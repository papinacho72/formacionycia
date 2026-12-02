import { beforeEach, describe, expect, it } from "vitest";

import { POST as postCandidatura } from "@/app/api/candidaturas/route";
import { POST as postInscripcion } from "@/app/api/inscripciones/route";
import { GET as getHilos, POST as postHilo } from "@/app/api/comunidad/hilos/route";
import { POST as postRespuesta } from "@/app/api/comunidad/hilos/[id]/respuestas/route";
import { POST as postContacto } from "@/app/api/contacto-empresa/route";
import { resetCommunityStore } from "@/lib/community-store";
import { EVENTOS } from "@/lib/data/eventos";
import { OFERTAS } from "@/lib/data/ofertas";
import { resetRateLimits } from "@/lib/rate-limit";

let ip = 0;
function nextIp(): string {
  ip += 1;
  return `10.0.0.${ip}`;
}

function jsonRequest(url: string, body: unknown, forwarded = nextIp()): Request {
  return new Request(`http://localhost:3000${url}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": forwarded,
    },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  resetRateLimits();
  resetCommunityStore();
});

describe("POST /api/candidaturas", () => {
  const body = {
    ofertaId: OFERTAS[0]!.id,
    nombre: "Lucía Gómez",
    email: "lucia@example.com",
    telefono: "+34 600 123 456",
    mensaje: "Estudio DAW y quiero aprender con un equipo real de la sierra.",
    disponibilidad: "Inmediata",
    privacidad: true,
  };

  it("acepta una candidatura válida", async () => {
    const response = await postCandidatura(jsonRequest("/api/candidaturas", body));
    expect(response.status).toBe(200);
    const data = (await response.json()) as { ok: boolean; message: string };
    expect(data.ok).toBe(true);
    expect(data.message).toContain("48 horas");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("rechaza datos inválidos con errores por campo", async () => {
    const response = await postCandidatura(
      jsonRequest("/api/candidaturas", { ...body, email: "mal", privacidad: false }),
    );
    expect(response.status).toBe(422);
    const data = (await response.json()) as { ok: boolean; errors: Record<string, string> };
    expect(data.ok).toBe(false);
    expect(data.errors.email).toBeDefined();
    expect(data.errors.privacidad).toBeDefined();
  });

  it("rechaza content-type incorrecto y cuerpos enormes", async () => {
    const wrongType = new Request("http://localhost:3000/api/candidaturas", {
      method: "POST",
      headers: { "Content-Type": "text/plain", "x-forwarded-for": nextIp() },
      body: "hola",
    });
    expect((await postCandidatura(wrongType)).status).toBe(415);

    const huge = jsonRequest("/api/candidaturas", {
      ...body,
      mensaje: "a".repeat(25_000),
    });
    expect((await postCandidatura(huge)).status).toBe(413);
  });

  it("acepta silenciosamente el honeypot sin persistir la candidatura", async () => {
    const response = await postCandidatura(
      jsonRequest("/api/candidaturas", { ...body, website: "http://spam.example" }),
    );
    expect(response.status).toBe(200);
    const data = (await response.json()) as { ok: boolean };
    expect(data.ok).toBe(true);
  });

  it("limita los envíos por IP", async () => {
    const forwarded = nextIp();
    for (let intento = 0; intento < 5; intento += 1) {
      const ok = await postCandidatura(jsonRequest("/api/candidaturas", body, forwarded));
      expect(ok.status).toBe(200);
    }
    const blocked = await postCandidatura(jsonRequest("/api/candidaturas", body, forwarded));
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).not.toBeNull();
  });
});

describe("POST /api/inscripciones", () => {
  it("confirma una plaza válida", async () => {
    const response = await postInscripcion(
      jsonRequest("/api/inscripciones", {
        eventoId: EVENTOS[0]!.id,
        nombre: "Iván",
        email: "ivan@example.com",
        municipio: "Colmenarejo",
        privacidad: true,
      }),
    );
    expect(response.status).toBe(200);
    const data = (await response.json()) as { ok: boolean };
    expect(data.ok).toBe(true);
  });

  it("rechaza un evento inexistente", async () => {
    const response = await postInscripcion(
      jsonRequest("/api/inscripciones", {
        eventoId: "fantasma",
        nombre: "Iván",
        email: "ivan@example.com",
        municipio: "Colmenarejo",
        privacidad: true,
      }),
    );
    expect(response.status).toBe(422);
  });
});

describe("API de comunidad", () => {
  it("lista los hilos semilla", async () => {
    const response = await getHilos();
    const data = (await response.json()) as { ok: boolean; hilos: unknown[] };
    expect(data.ok).toBe(true);
    expect(data.hilos.length).toBeGreaterThan(0);
  });

  it("crea un hilo y una respuesta persistente", async () => {
    const created = await postHilo(
      jsonRequest("/api/comunidad/hilos", {
        categoriaId: "dudas-codigo-ia",
        titulo: "¿Cómo testeo un componente cliente con Vitest?",
        autor: "Álvaro",
        contenido:
          "Estoy empezando con Testing Library y no sé cómo aislar el router de Next en las pruebas.",
        privacidad: true,
      }),
    );
    expect(created.status).toBe(201);
    const createdData = (await created.json()) as {
      ok: boolean;
      hilo: { id: string; titulo: string };
    };
    expect(createdData.ok).toBe(true);
    expect(createdData.hilo.titulo).toContain("Vitest");

    const replied = await postRespuesta(
      jsonRequest(`/api/comunidad/hilos/${createdData.hilo.id}/respuestas`, {
        autor: "Nerea",
        contenido: "Mockea next/navigation y renderiza el componente con RTL.",
        privacidad: true,
      }),
      { params: Promise.resolve({ id: createdData.hilo.id }) },
    );
    expect(replied.status).toBe(201);

    const list = await getHilos();
    const listData = (await list.json()) as {
      hilos: Array<{ id: string; respuestas: unknown[] }>;
    };
    const stored = listData.hilos.find((hilo) => hilo.id === createdData.hilo.id);
    expect(stored?.respuestas).toHaveLength(1);
  });

  it("devuelve 404 al responder a un hilo inexistente", async () => {
    const response = await postRespuesta(
      jsonRequest("/api/comunidad/hilos/no-existe/respuestas", {
        autor: "Nerea",
        contenido: "Hola",
        privacidad: true,
      }),
      { params: Promise.resolve({ id: "no-existe" }) },
    );
    expect(response.status).toBe(404);
  });

  it("rechaza hilos sin categoría válida", async () => {
    const response = await postHilo(
      jsonRequest("/api/comunidad/hilos", {
        categoriaId: "inventada",
        titulo: "Un título suficientemente largo",
        autor: "Álvaro",
        contenido: "Contenido suficientemente largo para pasar la validación del servidor.",
        privacidad: true,
      }),
    );
    expect(response.status).toBe(422);
  });
});

describe("POST /api/contacto-empresa", () => {
  it("registra una solicitud B2B válida", async () => {
    const response = await postContacto(
      jsonRequest("/api/contacto-empresa", {
        empresa: "Pyme Sierra",
        nombre: "Elena",
        email: "elena@pyme.es",
        tipo: "Pyme",
        mensaje: "Queremos firmar un convenio y formar al equipo en IA aplicada.",
        privacidad: true,
      }),
    );
    expect(response.status).toBe(200);
    const data = (await response.json()) as { ok: boolean };
    expect(data.ok).toBe(true);
  });

  it("rechaza solicitudes incompletas", async () => {
    const response = await postContacto(
      jsonRequest("/api/contacto-empresa", { empresa: "", tipo: "Otro" }),
    );
    expect(response.status).toBe(422);
  });
});
