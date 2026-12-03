import { beforeEach, describe, expect, it } from "vitest";

import { POST as postRegistro } from "@/app/api/alumnos/registro/route";
import { POST as postLogin } from "@/app/api/alumnos/login/route";
import { POST as postLogout } from "@/app/api/alumnos/logout/route";
import { PATCH as patchPerfil } from "@/app/api/alumnos/perfil/route";
import { POST as postEvento } from "@/app/api/alumnos/eventos/route";
import { POST as postCandidatura } from "@/app/api/candidaturas/route";
import { POST as postSync } from "@/app/api/sync/students/route";
import { EVENTOS } from "@/lib/data/eventos";
import { OFERTAS } from "@/lib/data/ofertas";
import { resetRateLimits } from "@/lib/rate-limit";
import {
  createStudentSessionToken,
  hashPassword,
  STUDENT_COOKIE,
  verifyPassword,
  verifyStudentSessionToken,
} from "@/lib/student-auth";
import {
  findStudentById,
  findStudentByEmail,
  findStudentDiploma,
  getStudentDashboard,
  grantDiploma,
  recordEventRegistration,
  resetStudentStoreForTests,
  upsertEnrollment,
} from "@/lib/student-store";
import { AREAS_INTERES } from "@/lib/student-types";
import {
  validateLoginAlumno,
  validatePerfilAlumno,
  validateRegistroAlumno,
} from "@/lib/student-validation";

let ip = 0;
function nextIp(): string {
  ip += 1;
  return `10.20.0.${ip}`;
}

interface RequestOptions {
  cookie?: string;
  forwarded?: string;
}

function jsonRequest(
  url: string,
  body: unknown,
  { cookie, forwarded = nextIp() }: RequestOptions = {},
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

const registro = {
  fullName: "Lucía Gómez Pérez",
  email: "lucia@example.com",
  password: "Sierra2026",
  municipality: "Valdemorillo",
  profile: "Estudiante",
  level: "Desde cero",
  areas: ["IA Aplicada", "Data Science"],
  rgpd: true,
};

function cookieFrom(response: Response): string {
  const setCookie = response.headers.get("set-cookie") ?? "";
  expect(setCookie).toContain(`${STUDENT_COOKIE}=`);
  return setCookie.split(";")[0] ?? "";
}

async function registerStudent(forwarded = nextIp()) {
  const response = await postRegistro(jsonRequest("/api/alumnos/registro", registro, { forwarded }));
  expect(response.status).toBe(201);
  const data = (await response.json()) as {
    student: { id: string; email: string; passwordHash?: string };
  };
  return { response, student: data.student, cookie: cookieFrom(response) };
}

beforeEach(() => {
  resetRateLimits();
  resetStudentStoreForTests();
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.FORMATION_SESSION_SECRET;
  delete process.env.FORMATION_SYNC_TOKEN;
  delete process.env.WEBYCIA_OS_WEBHOOK_URL;
});

describe("hash de contraseñas", () => {
  it("hashea con scrypt y verifica la contraseña correcta", async () => {
    const hash = await hashPassword("Sierra2026");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(hash.includes("Sierra2026")).toBe(false);
    await expect(verifyPassword("Sierra2026", hash)).resolves.toBe(true);
    await expect(verifyPassword("otra-clave", hash)).resolves.toBe(false);
  });

  it("usa sal distinta por usuario y rechaza formatos corruptos", async () => {
    const [a, b] = await Promise.all([hashPassword("Sierra2026"), hashPassword("Sierra2026")]);
    expect(a).not.toBe(b);
    await expect(verifyPassword("Sierra2026", "plain-text")).resolves.toBe(false);
    await expect(verifyPassword("Sierra2026", "")).resolves.toBe(false);
  });
});

describe("token de sesión firmado", () => {
  it("crea y verifica un token con la versión del alumno", () => {
    const token = createStudentSessionToken("student-id", 3, 60);
    const payload = verifyStudentSessionToken(token);
    expect(payload?.studentId).toBe("student-id");
    expect(payload?.version).toBe(3);
  });

  it("rechaza tokens manipulados o caducados", () => {
    const token = createStudentSessionToken("student-id", 1, 60);
    expect(verifyStudentSessionToken(`${token}x`)).toBeNull();
    expect(verifyStudentSessionToken(undefined)).toBeNull();
    expect(verifyStudentSessionToken(createStudentSessionToken("student-id", 1, -5))).toBeNull();
  });
});

describe("registro de alumnos", () => {
  it("crea la cuenta, inicia sesión y no expone el hash", async () => {
    const { response, student, cookie } = await registerStudent();
    expect(cookie).toContain(`${STUDENT_COOKIE}=`);

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie.toLowerCase()).toContain("httponly");
    expect(setCookie.toLowerCase()).toContain("samesite=lax");

    expect(student.id).toBeTruthy();
    expect(student.email).toBe("lucia@example.com");
    expect("passwordHash" in student).toBe(false);

    const stored = await findStudentByEmail("lucia@example.com");
    expect(stored?.fullName).toBe("Lucía Gómez Pérez");
    expect(stored?.areas).toContain("IA Aplicada");

    const session = verifyStudentSessionToken(cookie.slice(STUDENT_COOKIE.length + 1));
    expect(session?.studentId).toBe(student.id);
  });

  it("rechaza un correo duplicado sin filtrar la cuenta", async () => {
    await registerStudent();
    const response = await postRegistro(
      jsonRequest("/api/alumnos/registro", registro, { forwarded: nextIp() }),
    );
    expect(response.status).toBe(409);
    const data = (await response.json()) as { errors: Record<string, string> };
    expect(data.errors.email).toContain("Ya existe");
  });

  it("valida contraseña débil, áreas, municipio y RGPD", async () => {
    const response = await postRegistro(
      jsonRequest("/api/alumnos/registro", {
        ...registro,
        password: "corta",
        areas: [],
        municipality: "Marte",
        rgpd: false,
      }),
    );
    expect(response.status).toBe(422);
    const data = (await response.json()) as { errors: Record<string, string> };
    expect(data.errors.password).toBeDefined();
    expect(data.errors.areas).toBeDefined();
    expect(data.errors.municipality).toBeDefined();
    expect(data.errors.rgpd).toBeDefined();
  });

  it("ignora el honeypot sin crear cuenta", async () => {
    const response = await postRegistro(
      jsonRequest("/api/alumnos/registro", { ...registro, website: "http://spam.example" }),
    );
    expect(response.status).toBe(201);
    await expect(findStudentByEmail(registro.email)).resolves.toBeNull();
  });
});

describe("inicio de sesión", () => {
  it("entra con credenciales correctas", async () => {
    await registerStudent();
    const response = await postLogin(
      jsonRequest("/api/alumnos/login", {
        email: "lucia@example.com",
        password: "Sierra2026",
      }),
    );
    expect(response.status).toBe(200);
    cookieFrom(response);
  });

  it("rechaza contraseña incorrecta y correo desconocido", async () => {
    await registerStudent();
    const wrong = await postLogin(
      jsonRequest("/api/alumnos/login", {
        email: "lucia@example.com",
        password: "Incorrecta2026",
      }),
    );
    expect(wrong.status).toBe(401);

    const unknown = await postLogin(
      jsonRequest("/api/alumnos/login", {
        email: "nadie@example.com",
        password: "Sierra2026",
      }),
    );
    expect(unknown.status).toBe(401);
  });

  it("limita los intentos por IP", async () => {
    const forwarded = nextIp();
    for (let intento = 0; intento < 8; intento += 1) {
      const response = await postLogin(
        jsonRequest(
          "/api/alumnos/login",
          { email: "nadie@example.com", password: "Sierra2026" },
          { forwarded },
        ),
      );
      expect(response.status).toBe(401);
    }
    const blocked = await postLogin(
      jsonRequest(
        "/api/alumnos/login",
        { email: "nadie@example.com", password: "Sierra2026" },
        { forwarded },
      ),
    );
    expect(blocked.status).toBe(429);
  });

  it("cierra la sesión y caduca la cookie", async () => {
    const response = await postLogout();
    expect(response.status).toBe(200);
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${STUDENT_COOKIE}=`);
    expect(setCookie.toLowerCase()).toContain("max-age=0");
  });
});

describe("perfil del alumno", () => {
  it("exige sesión", async () => {
    const response = await patchPerfil(
      jsonRequest("/api/alumnos/perfil", { municipality: "Madrid" }, {}, "PATCH"),
    );
    expect(response.status).toBe(401);
  });

  it("actualiza municipio, áreas y enlaces", async () => {
    const { student, cookie } = await registerStudent();
    const response = await patchPerfil(
      jsonRequest(
        "/api/alumnos/perfil",
        {
          municipality: "Madrid",
          profile: "Junior",
          level: "Intermedio",
          areas: ["Desarrollo con IA"],
          bio: "Construyo automatizaciones para pymes de la sierra.",
          github: "https://github.com/lucia-dev",
          linkedin: "https://www.linkedin.com/in/lucia-dev",
        },
        { cookie },
        "PATCH",
      ),
    );
    expect(response.status).toBe(200);
    const data = (await response.json()) as {
      student: { municipality: string; areas: string[]; github: string };
    };
    expect(data.student.municipality).toBe("Madrid");
    expect(data.student.areas).toEqual(["Desarrollo con IA"]);
    expect(data.student.github).toBe("https://github.com/lucia-dev");

    const stored = await findStudentById(student.id);
    expect(stored?.level).toBe("Intermedio");
  });

  it("rechaza áreas o enlaces no válidos", async () => {
    const { cookie } = await registerStudent();
    const response = await patchPerfil(
      jsonRequest(
        "/api/alumnos/perfil",
        {
          municipality: "Valdemorillo",
          profile: "Estudiante",
          level: "Desde cero",
          areas: ["Astrofísica"],
          github: "http://example.com/perfil",
        },
        { cookie },
        "PATCH",
      ),
    );
    expect(response.status).toBe(422);
    const data = (await response.json()) as { errors: Record<string, string> };
    expect(data.errors.areas).toBeDefined();
    expect(data.errors.github).toBeDefined();
  });
});

describe("campus: eventos, candidaturas, cursos y diplomas", () => {
  it("inscribe en un clic y guarda el evento en el campus", async () => {
    const { student, cookie } = await registerStudent();
    const unauthorized = await postEvento(
      jsonRequest("/api/alumnos/eventos", { eventoId: EVENTOS[0]!.id }),
    );
    expect(unauthorized.status).toBe(401);

    const first = await postEvento(
      jsonRequest("/api/alumnos/eventos", { eventoId: EVENTOS[0]!.id }, { cookie }),
    );
    expect(first.status).toBe(200);

    const stored = await findStudentById(student.id);
    const dashboard = await getStudentDashboard(stored!);
    expect(dashboard.events).toHaveLength(1);
    expect(dashboard.events[0]?.eventoId).toBe(EVENTOS[0]!.id);

    const second = await postEvento(
      jsonRequest("/api/alumnos/eventos", { eventoId: EVENTOS[0]!.id }, { cookie }),
    );
    const secondData = (await second.json()) as { message: string };
    expect(secondData.message).toContain("Ya estabas apuntado");
    const after = await getStudentDashboard(stored!);
    expect(after.events).toHaveLength(1);
  });

  it("vincula una inscripción anónima previa al iniciar sesión", async () => {
    const { student, cookie } = await registerStudent();
    await recordEventRegistration({
      eventoId: EVENTOS[1]!.id,
      name: "Lucía Gómez Pérez",
      email: registro.email,
      municipality: "Valdemorillo",
      studentId: null,
    });

    const linked = await postEvento(
      jsonRequest("/api/alumnos/eventos", { eventoId: EVENTOS[1]!.id }, { cookie }),
    );
    expect(linked.status).toBe(200);
    const data = (await linked.json()) as { message: string };
    expect(data.message).toContain("Ya estabas apuntado");

    const stored = await findStudentById(student.id);
    const dashboard = await getStudentDashboard(stored!);
    expect(dashboard.events).toHaveLength(1);
  });

  it("vincula la candidatura enviada desde /ofertas", async () => {
    const { student, cookie } = await registerStudent();
    const body = {
      ofertaId: OFERTAS[0]!.id,
      nombre: "Lucía Gómez Pérez",
      email: "lucia@example.com",
      mensaje: "Estudio DAW y quiero aprender con un equipo real de la sierra.",
      disponibilidad: "Inmediata",
      privacidad: true,
    };
    const first = await postCandidatura(
      jsonRequest("/api/candidaturas", body, { cookie }),
    );
    expect(first.status).toBe(200);
    const firstData = (await first.json()) as { linkedToCampus: boolean };
    expect(firstData.linkedToCampus).toBe(true);

    const stored = await findStudentById(student.id);
    const dashboard = await getStudentDashboard(stored!);
    expect(dashboard.applications).toHaveLength(1);
    expect(dashboard.applications[0]?.ofertaId).toBe(OFERTAS[0]!.id);

    const second = await postCandidatura(
      jsonRequest("/api/candidaturas", body, { cookie }),
    );
    const secondData = (await second.json()) as { message: string };
    expect(secondData.message).toContain("Ya tenías");
    const after = await getStudentDashboard(stored!);
    expect(after.applications).toHaveLength(1);
  });

  it("muestra cursos con progreso y diplomas verificables", async () => {
    const { student } = await registerStudent();
    const stored = await findStudentById(student.id);

    await upsertEnrollment({
      studentId: student.id,
      routeSlug: "ia-aplicada-negocio",
      groupName: "Grupo Sierra · Otoño 2026",
      progress: 40,
    });
    const diploma = await grantDiploma({
      code: "FYC-2026-A1B2",
      studentId: student.id,
      title: "IA aplicada a negocio y productividad",
      routeSlug: "ia-aplicada-negocio",
      hours: 40,
      level: "Desde cero",
      issuedAt: "2026-05-20",
    });
    expect(diploma?.code).toBe("FYC-2026-A1B2");

    const dashboard = await getStudentDashboard(stored!);
    expect(dashboard.courses).toHaveLength(1);
    expect(dashboard.courses[0]?.progress).toBe(40);
    expect(dashboard.diplomas).toHaveLength(1);
    expect(dashboard.diplomas[0]?.issuedBy).toBe("Webycia OS");

    const found = await findStudentDiploma(student.id, "fyc-2026-a1b2");
    expect(found?.title).toBe("IA aplicada a negocio y productividad");
    await expect(findStudentDiploma("otro-alumno", "FYC-2026-A1B2")).resolves.toBeNull();
  });
});

describe("sincronización con Webycia OS", () => {
  it("exige el token de sincronización y Supabase de escritura", async () => {
    process.env.FORMATION_SYNC_TOKEN = "token-secreto";

    const noToken = await postSync(
      jsonRequest("/api/sync/students", { resource: "student", email: registro.email }),
    );
    expect(noToken.status).toBe(401);

    const unauthorized = await postSync(
      jsonRequest(
        "/api/sync/students",
        { resource: "student", email: registro.email },
        { cookie: "" },
      ),
    );
    expect(unauthorized.status).toBe(401);

    const request = new Request("http://localhost:3000/api/sync/students", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer token-secreto",
        "x-forwarded-for": nextIp(),
      },
      body: JSON.stringify({ resource: "student", email: registro.email }),
    });
    const unavailable = await postSync(request);
    expect(unavailable.status).toBe(503);
  });
});

describe("validación del portal", () => {
  it("exige nombre y apellidos, correo y contraseña fuerte", () => {
    const result = validateRegistroAlumno({
      fullName: "Lucía",
      email: "mal",
      password: "12345678",
      municipality: "Valdemorillo",
      profile: "Estudiante",
      level: "Desde cero",
      areas: ["IA Aplicada"],
      rgpd: true,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.fullName).toBeDefined();
      expect(result.errors.email).toBeDefined();
      expect(result.errors.password).toBeDefined();
    }
  });

  it("acepta un alta completa con áreas deduplicadas", () => {
    const result = validateRegistroAlumno({
      ...registro,
      areas: ["IA Aplicada", "IA Aplicada", "Data Science"],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.areas).toEqual(["IA Aplicada", "Data Science"]);
      expect(result.data.email).toBe("lucia@example.com");
    }
  });

  it("valida login y perfil", () => {
    expect(validateLoginAlumno({ email: "lucia@example.com" }).ok).toBe(false);
    const perfil = validatePerfilAlumno({
      municipality: "Remoto",
      profile: "Profesional",
      level: "Avanzado",
      areas: [AREAS_INTERES[0]],
      bio: "",
      github: "",
      linkedin: "https://www.linkedin.com/in/lucia",
    });
    expect(perfil.ok).toBe(true);
  });
});
