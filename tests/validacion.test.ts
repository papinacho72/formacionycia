import { describe, expect, it } from "vitest";

import { OFERTAS } from "@/lib/data/ofertas";
import { EVENTOS } from "@/lib/data/eventos";
import {
  isValidEmail,
  sanitizeText,
  validateCandidatura,
  validateContactoEmpresa,
  validateHilo,
  validateInscripcion,
  validateRespuesta,
} from "@/lib/validation";

const oferta = OFERTAS[0]!;
const evento = EVENTOS[0]!;

const candidaturaValida = {
  ofertaId: oferta.id,
  nombre: "Lucía Gómez",
  email: "lucia@example.com",
  telefono: "+34 600 123 456",
  mensaje: "Estudio DAW y quiero aprender con un equipo real en la sierra.",
  disponibilidad: "Inmediata",
  privacidad: true,
};

describe("sanitizeText", () => {
  it("recorta, normaliza y elimina caracteres de control", () => {
    expect(sanitizeText("  hola\u0000 mundo \n\n\n\n otra  ")).toBe("hola mundo\n\n otra");
    expect(sanitizeText(42)).toBe("");
    expect(sanitizeText(null)).toBe("");
  });

  it("limita la longitud máxima", () => {
    expect(sanitizeText("a".repeat(100), 10)).toHaveLength(10);
  });

  it("conserva acentos y signos españoles", () => {
    expect(sanitizeText("Formación, ¿qué tal? ¡Bien!")).toBe("Formación, ¿qué tal? ¡Bien!");
  });
});

describe("email", () => {
  it("acepta correos válidos y rechaza inválidos", () => {
    expect(isValidEmail("hola@example.com")).toBe(true);
    expect(isValidEmail("a.b+c@sub.example.es")).toBe(true);
    expect(isValidEmail("sin-arroba.example.com")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
    expect(isValidEmail("a b@example.com")).toBe(false);
    expect(isValidEmail("a@example.com\nBcc: x@y.com")).toBe(false);
    expect(isValidEmail(`${"a".repeat(250)}@example.com`)).toBe(false);
  });
});

describe("candidatura", () => {
  it("acepta una candidatura completa", () => {
    const result = validateCandidatura(candidaturaValida);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.email).toBe("lucia@example.com");
      expect(result.data.privacidad).toBe(true);
    }
  });

  it("exige una oferta existente", () => {
    const result = validateCandidatura({ ...candidaturaValida, ofertaId: "inventada" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.ofertaId).toBeDefined();
  });

  it("rechaza email inválido, mensaje corto y consentimiento ausente", () => {
    const result = validateCandidatura({
      ...candidaturaValida,
      email: "no-es-email",
      mensaje: "corto",
      privacidad: false,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.email).toBeDefined();
      expect(result.errors.mensaje).toBeDefined();
      expect(result.errors.privacidad).toBeDefined();
    }
  });

  it("rechaza disponibilidad y teléfono inválidos", () => {
    const result = validateCandidatura({
      ...candidaturaValida,
      disponibilidad: "Cuando pueda",
      telefono: "llámame",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.disponibilidad).toBeDefined();
      expect(result.errors.telefono).toBeDefined();
    }
  });

  it("rechaza cuerpos que no son objetos", () => {
    expect(validateCandidatura(null).ok).toBe(false);
    expect(validateCandidatura(["array"]).ok).toBe(false);
    expect(validateCandidatura("texto").ok).toBe(false);
  });
});

describe("inscripción a eventos", () => {
  it("acepta datos válidos y normaliza el email", () => {
    const result = validateInscripcion({
      eventoId: evento.id,
      nombre: "Iván",
      email: "IVAN@Example.COM",
      municipio: "Colmenarejo",
      privacidad: true,
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.email).toBe("ivan@example.com");
  });

  it("rechaza evento inexistente o municipio vacío", () => {
    const result = validateInscripcion({
      eventoId: "no-existe",
      nombre: "Iván",
      email: "ivan@example.com",
      municipio: "",
      privacidad: true,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.eventoId).toBeDefined();
      expect(result.errors.municipio).toBeDefined();
    }
  });
});

describe("hilos y respuestas", () => {
  it("acepta un hilo correcto", () => {
    const result = validateHilo({
      categoriaId: "dudas-codigo-ia",
      titulo: "Error al desplegar en Vercel con Next.js",
      autor: "Álvaro",
      contenido: "Me falla el build al importar un módulo de servidor en un componente cliente.",
      privacidad: true,
    });
    expect(result.ok).toBe(true);
  });

  it("rechaza categoría desconocida y título corto", () => {
    const result = validateHilo({
      categoriaId: "general",
      titulo: "Hola",
      autor: "Álvaro",
      contenido: "Contenido suficientemente largo para pasar la validación mínima.",
      privacidad: true,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.categoriaId).toBeDefined();
      expect(result.errors.titulo).toBeDefined();
    }
  });

  it("acepta y rechaza respuestas", () => {
    expect(
      validateRespuesta({ autor: "Nerea", contenido: "Prueba con es-ES fijo.", privacidad: true }).ok,
    ).toBe(true);
    expect(validateRespuesta({ autor: "N", contenido: "", privacidad: false }).ok).toBe(false);
  });
});

describe("contacto de empresas", () => {
  it("acepta una solicitud B2B válida", () => {
    const result = validateContactoEmpresa({
      empresa: "Pyme Sierra",
      nombre: "Elena",
      email: "elena@pyme.es",
      tipo: "Pyme",
      mensaje: "Necesitamos una persona junior para datos y formación en IA.",
      privacidad: true,
    });
    expect(result.ok).toBe(true);
  });

  it("rechaza tipo de organización no permitido", () => {
    const result = validateContactoEmpresa({
      empresa: "Pyme Sierra",
      nombre: "Elena",
      email: "elena@pyme.es",
      tipo: "Multinacional",
      mensaje: "Necesitamos una persona junior para datos y formación en IA.",
      privacidad: true,
    });
    expect(result.ok).toBe(false);
  });
});
