import { beforeEach, describe, expect, it } from "vitest";

import { GET as getAsociadoSesion } from "@/app/api/asociados/sesion/route";
import { POST as postAsociadoLogin } from "@/app/api/asociados/login/route";
import { POST as postAsociadoLogout } from "@/app/api/asociados/logout/route";
import { PATCH as patchAsociadoPerfil } from "@/app/api/asociados/perfil/route";
import { POST as postAsociadoRegistro } from "@/app/api/asociados/registro/route";
import { POST as postOferta } from "@/app/api/asociados/ofertas/route";
import { PATCH as patchOferta } from "@/app/api/asociados/ofertas/[id]/route";
import { POST as postCandidatura } from "@/app/api/candidaturas/route";
import { GET as getAlumnoSesion } from "@/app/api/alumnos/sesion/route";
import { POST as postSync } from "@/app/api/sync/asociados/route";
import {
  ASSOCIATE_COOKIE,
  createAssociateSessionToken,
  verifyAssociateSessionToken,
} from "@/lib/associate-auth";
import { getAssociateDashboard } from "@/lib/associate-store";
import {
  findAssociateByEmail,
  listAssociateSyncLogForTests,
  resetAssociateStoreForTests,
  setAssociateConvenioStatus,
  upsertTrainee,
  upsertTraining,
} from "@/lib/associate-store";
import { getOfertaIds, getOfertas } from "@/lib/data/queries";
import { createStudentSessionToken, STUDENT_COOKIE, verifyStudentSessionToken } from "@/lib/student-auth";
import { resetRateLimits } from "@/lib/rate-limit";
import { resetStudentStoreForTests } from "@/lib/student-store";
import { validateOfertaAsociada, validateRegistroAsociado } from "@/lib/associate-validation";

let ip = 0;
function nextIp(): string {
  ip += 1;
  return `10.30.0.${ip}`;
}

function jsonRequest(
  url: string,
  body: unknown,
  { cookie, forwarded = nextIp() }: { cookie?: string; forwarded?: string } = {},
  method = "POST",
): Request {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-forwarded-for": forwarded,
  };
  if (cookie) headers.cookie = cookie;
  return new Request(`http://localhost:3000${url}`, {
    method,
    headers,
    body: JSON.stringify(body),
  });
}

function plainRequest(url: string, cookie?: string): Request {
  const headers: Record<string, string> = { "x-forwarded-for": nextIp() };
  if (cookie) headers.cookie = cookie;
  return new Request(`http://localhost:3000${url}`, { method: "GET", headers });
}

const alta = {
  razonSocial: "Sierra Formación S.L.",
  nombreComercial: "Aula Sierra",
  cif: "B12345678",
  tipoEntidad: "Centro formativo / Academia",
  municipio: "Valdemorillo",
  personaContacto: "Ana Torres",
  email: "alta@aulasierra.example",
  telefono: "+34 600 111 222",
  password: "Sierra2026",
  modalidades: ["Prácticas con convenio", "Formación FUNDAE"],
  sede: "Calle Real 1",
  aulas: 3,
  rgpd: true,
};

const oferta = {
  titulo: "Prácticas en desarrollo web con IA",
  municipio: "Valdemorillo",
  modalidad: "Híbrido",
  tipo: "Prácticas curriculares",
  area: "Desarrollo Web & IA",
  duracion: "4 meses · 20 h/semana",
  jornada: "Tardes",
  incorporacion: "Enero 2027",
  compensacion: "Bolsa de 420 €/mes",
  descripcion:
    "Vacante real para alumnado de FP que quiera construir producto con React y agentes de IA.",
  responsabilidades: ["Construir componentes React", "Documentar entregas"],
  requisitos: ["Estar matriculado en FP"],
  plazas: 2,
};

function cookieFrom(response: Response, name = ASSOCIATE_COOKIE): string {
  const setCookie = response.headers.get("set-cookie") ?? "";
  expect(setCookie).toContain(`${name}=`);
  return setCookie.split(";")[0] ?? "";
}

async function registerAssociate(email = alta.email, forwarded = nextIp()) {
  const response = await postAsociadoRegistro(
    jsonRequest("/api/asociados/registro", { ...alta, email }, { forwarded }),
  );
  expect(response.status).toBe(201);
  const data = (await response.json()) as {
    associate: { id: string; convenioStatus: string; email: string; passwordHash?: string };
  };
  return { response, associate: data.associate, cookie: cookieFrom(response) };
}

beforeEach(() => {
  resetRateLimits();
  resetAssociateStoreForTests();
  resetStudentStoreForTests();
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.FORMATION_SESSION_SECRET;
  delete process.env.FORMATION_SYNC_TOKEN;
  delete process.env.WEBYCIA_OS_WEBHOOK_URL;
});

describe("sesión de entidad separada del alumno", () => {
  it("firma un token de asociado y rechaza el token del alumno", () => {
    const associateToken = createAssociateSessionToken("associate-1", 1);
    const studentToken = createStudentSessionToken("student-1", 1);

    expect(verifyAssociateSessionToken(associateToken)).toMatchObject({
      associateId: "associate-1",
      version: 1,
    });
    expect(verifyAssociateSessionToken(studentToken)).toBeNull();
    expect(verifyStudentSessionToken(associateToken)).toBeNull();
    expect(ASSOCIATE_COOKIE).not.toBe(STUDENT_COOKIE);
  });
});

describe("alta de entidad asociada", () => {
  it("crea la entidad en validación, abre sesión y notifica a Webycia OS", async () => {
    const { response, associate, cookie } = await registerAssociate();

    expect(response.status).toBe(201);
    expect(associate.convenioStatus).toBe("pending");
    expect(associate.email).toBe(alta.email);
    expect(associate.passwordHash).toBeUndefined();
    expect(cookie).toContain(`${ASSOCIATE_COOKIE}=`);

    const saved = await findAssociateByEmail(alta.email);
    expect(saved?.convenioStatus).toBe("pending");
    expect(saved?.modalidades).toEqual(alta.modalidades);
    expect(saved?.passwordHash.startsWith("scrypt$")).toBe(true);

    const log = listAssociateSyncLogForTests(associate.id);
    expect(log.some((entry) => entry.event === "associate.registered")).toBe(true);
  });

  it("rechaza un correo duplicado sin revelar la cuenta", async () => {
    await registerAssociate();
    const response = await postAsociadoRegistro(
      jsonRequest("/api/asociados/registro", alta, { forwarded: nextIp() }),
    );
    expect(response.status).toBe(409);
    const data = (await response.json()) as { errors: Record<string, string> };
    expect(data.errors.email).toContain("Ya existe");
  });

  it("valida CIF, contraseña, modalidad y RGPD", () => {
    const result = validateRegistroAsociado({
      ...alta,
      cif: "12",
      password: "corta",
      modalidades: [],
      rgpd: false,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.cif).toBeTruthy();
      expect(result.errors.password).toBeTruthy();
      expect(result.errors.modalidades).toBeTruthy();
      expect(result.errors.rgpd).toBeTruthy();
    }
  });

  it("ignora el honeypot sin crear entidad", async () => {
    const response = await postAsociadoRegistro(
      jsonRequest(
        "/api/asociados/registro",
        { ...alta, website: "spam" },
        { forwarded: nextIp() },
      ),
    );
    expect(response.status).toBe(201);
    expect(await findAssociateByEmail(alta.email)).toBeNull();
  });
});

describe("acceso y aislamiento de roles", () => {
  it("entra con credenciales correctas y cierra sesión", async () => {
    await registerAssociate();
    const response = await postAsociadoLogin(
      jsonRequest(
        "/api/asociados/login",
        { email: alta.email, password: alta.password },
        { forwarded: nextIp() },
      ),
    );
    expect(response.status).toBe(200);
    const cookie = cookieFrom(response);

    const sesion = await getAsociadoSesion(plainRequest("/api/asociados/sesion", cookie));
    expect(sesion.status).toBe(200);

    const logout = await postAsociadoLogout();
    expect(logout.headers.get("set-cookie") ?? "").toContain(`${ASSOCIATE_COOKIE}=;`);
  });

  it("rechaza contraseña incorrecta y entidad suspendida", async () => {
    const { associate } = await registerAssociate();

    const wrong = await postAsociadoLogin(
      jsonRequest(
        "/api/asociados/login",
        { email: alta.email, password: "OtraClave9" },
        { forwarded: nextIp() },
      ),
    );
    expect(wrong.status).toBe(401);

    const { setAssociateStatus } = await import("@/lib/associate-store");
    await setAssociateStatus(associate.id, "suspended");

    const suspended = await postAsociadoLogin(
      jsonRequest(
        "/api/asociados/login",
        { email: alta.email, password: alta.password },
        { forwarded: nextIp() },
      ),
    );
    expect(suspended.status).toBe(403);
  });

  it("no mezcla la cookie de entidad con la sesión de alumno", async () => {
    const { cookie } = await registerAssociate();

    const asStudent = await getAlumnoSesion(plainRequest("/api/alumnos/sesion", cookie));
    expect(asStudent.status).toBe(401);

    const studentToken = createStudentSessionToken("student-1", 1);
    const asAssociate = await getAsociadoSesion(
      plainRequest("/api/asociados/sesion", `${STUDENT_COOKIE}=${studentToken}`),
    );
    expect(asAssociate.status).toBe(401);
  });

  it("actualiza la ficha corporativa con la sesión de entidad", async () => {
    const { cookie, associate } = await registerAssociate();
    const response = await patchAsociadoPerfil(
      jsonRequest(
        "/api/asociados/perfil",
        {
          razonSocial: "Sierra Formación S.L.",
          nombreComercial: "Aula Sierra Nueva",
          cif: "B12345678",
          tipoEntidad: "Centro formativo / Academia",
          municipio: "El Escorial",
          personaContacto: "Ana Torres",
          telefono: "",
          modalidades: ["Formación FUNDAE"],
          sede: "Nueva sede 5",
          aulas: 5,
        },
        { cookie },
        "PATCH",
      ),
    );
    expect(response.status).toBe(200);
    const saved = await findAssociateByEmail(alta.email);
    expect(saved?.nombreComercial).toBe("Aula Sierra Nueva");
    expect(saved?.municipio).toBe("El Escorial");
    expect(saved?.id).toBe(associate.id);
  });
});

describe("ofertas de la entidad y candidaturas", () => {
  it("exige sesión de entidad para crear una vacante", async () => {
    const response = await postOferta(jsonRequest("/api/asociados/ofertas", oferta));
    expect(response.status).toBe(401);
  });

  it("crea borrador, no publica sin convenio activo y publica al activarlo", async () => {
    const { cookie, associate } = await registerAssociate();

    const created = await postOferta(
      jsonRequest("/api/asociados/ofertas", oferta, { cookie }),
    );
    expect(created.status).toBe(201);
    const createdData = (await created.json()) as {
      offer: { id: string; estado: string };
    };
    expect(createdData.offer.estado).toBe("draft");

    const toReview = await patchOferta(
      jsonRequest(
        `/api/asociados/ofertas/${createdData.offer.id}`,
        { estado: "review" },
        { cookie },
        "PATCH",
      ),
      { params: Promise.resolve({ id: createdData.offer.id }) },
    );
    expect(toReview.status).toBe(200);

    const blocked = await patchOferta(
      jsonRequest(
        `/api/asociados/ofertas/${createdData.offer.id}`,
        { estado: "published" },
        { cookie },
        "PATCH",
      ),
      { params: Promise.resolve({ id: createdData.offer.id }) },
    );
    expect(blocked.status).toBe(409);

    await setAssociateConvenioStatus(associate.id, "active");

    const published = await patchOferta(
      jsonRequest(
        `/api/asociados/ofertas/${createdData.offer.id}`,
        { estado: "published" },
        { cookie },
        "PATCH",
      ),
      { params: Promise.resolve({ id: createdData.offer.id }) },
    );
    expect(published.status).toBe(200);

    const ofertas = await getOfertas();
    const listed = ofertas.find((item) => item.id === createdData.offer.id);
    expect(listed?.empresa).toBe("Aula Sierra");
    expect(listed?.empresaTipo).toBe("Entidad asociada");

    const ids = await getOfertaIds();
    expect(ids).toContain(createdData.offer.id);
  });

  it("recibe la candidatura enviada desde /ofertas y la muestra en el portal", async () => {
    const { cookie, associate } = await registerAssociate();
    const created = await postOferta(
      jsonRequest("/api/asociados/ofertas", oferta, { cookie }),
    );
    const createdData = (await created.json()) as { offer: { id: string } };
    await setAssociateConvenioStatus(associate.id, "active");
    await patchOferta(
      jsonRequest(
        `/api/asociados/ofertas/${createdData.offer.id}`,
        { estado: "review" },
        { cookie },
        "PATCH",
      ),
      { params: Promise.resolve({ id: createdData.offer.id }) },
    );
    await patchOferta(
      jsonRequest(
        `/api/asociados/ofertas/${createdData.offer.id}`,
        { estado: "published" },
        { cookie },
        "PATCH",
      ),
      { params: Promise.resolve({ id: createdData.offer.id }) },
    );

    const application = await postCandidatura(
      jsonRequest("/api/candidaturas", {
        ofertaId: createdData.offer.id,
        nombre: "Lucía Gómez",
        email: "lucia@example.com",
        mensaje: "Me interesa mucho esta vacante y puedo incorporarme en enero.",
        disponibilidad: "En 1-3 meses",
        privacidad: true,
      }),
    );
    expect(application.status).toBe(200);

    const saved = await findAssociateByEmail(alta.email);
    expect(saved).not.toBeNull();
    if (!saved) return;
    const dashboard = await getAssociateDashboard(saved);
    expect(dashboard.candidates).toHaveLength(1);
    expect(dashboard.candidates[0]?.email).toBe("lucia@example.com");
    expect(dashboard.candidates[0]?.offerId).toBe(createdData.offer.id);
  });

  it("no permite que otra entidad modifique la vacante", async () => {
    const first = await registerAssociate();
    const created = await postOferta(
      jsonRequest("/api/asociados/ofertas", oferta, { cookie: first.cookie }),
    );
    const createdData = (await created.json()) as { offer: { id: string } };

    const second = await registerAssociate("otra@entidad.example");
    const response = await patchOferta(
      jsonRequest(
        `/api/asociados/ofertas/${createdData.offer.id}`,
        { estado: "review" },
        { cookie: second.cookie },
        "PATCH",
      ),
      { params: Promise.resolve({ id: createdData.offer.id }) },
    );
    expect(response.status).toBe(404);
  });
});

describe("alumnos en prácticas y formaciones FUNDAE", () => {
  it("muestra alumnos y formaciones provisionados por Webycia OS", async () => {
    const { associate } = await registerAssociate();

    await upsertTrainee(associate.id, {
      externalId: "tra-1",
      studentName: "Lucía Gómez",
      studentEmail: "lucia@example.com",
      programa: "Convenio de prácticas",
      routeSlug: "desarrollo-web-ia",
      groupName: "Grupo enero",
      hours: 300,
      progress: 60,
      status: "active",
      startDate: "2026-01-10",
      endDate: "2026-05-10",
      tutor: "Ana Torres",
    });
    await upsertTraining(associate.id, {
      externalId: "for-1",
      title: "IA aplicada para equipos",
      groupName: "Grupo A",
      hours: 20,
      participants: 12,
      bonified: true,
      status: "in_progress",
      startDate: "2026-02-01",
      endDate: "2026-02-20",
    });

    const saved = await findAssociateByEmail(alta.email);
    expect(saved).not.toBeNull();
    if (!saved) return;
    const dashboard = await getAssociateDashboard(saved);
    expect(dashboard.trainees).toHaveLength(1);
    expect(dashboard.trainees[0]?.progress).toBe(60);
    expect(dashboard.trainings).toHaveLength(1);
    expect(dashboard.trainings[0]?.bonified).toBe(true);
  });

  it("protege la API de sincronización y exige Supabase de escritura", async () => {
    const noToken = await postSync(jsonRequest("/api/sync/asociados", { resource: "associate" }));
    expect(noToken.status).toBe(503);

    process.env.FORMATION_SYNC_TOKEN = "sync-secret";
    const unauthorized = await postSync(
      jsonRequest("/api/sync/asociados", { resource: "associate" }),
    );
    expect(unauthorized.status).toBe(401);

    const request = new Request("http://localhost:3000/api/sync/asociados", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer sync-secret",
      },
      body: JSON.stringify({ resource: "associate" }),
    });
    const unavailable = await postSync(request);
    expect(unavailable.status).toBe(503);
  });
});

describe("validación de vacantes", () => {
  it("acepta una vacante completa y rechaza plazas u obligatorios inválidos", () => {
    const ok = validateOfertaAsociada(oferta);
    expect(ok.ok).toBe(true);

    const bad = validateOfertaAsociada({
      ...oferta,
      titulo: "",
      descripcion: "corta",
      plazas: 0,
      modalidad: "Teletrabajo total",
    });
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.errors.titulo).toBeTruthy();
      expect(bad.errors.descripcion).toBeTruthy();
      expect(bad.errors.plazas).toBeTruthy();
      expect(bad.errors.modalidad).toBeTruthy();
    }
  });
});
