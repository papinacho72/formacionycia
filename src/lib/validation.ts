import { OFERTA_IDS } from "@/lib/data/ofertas";
import { EVENTO_IDS } from "@/lib/data/eventos";
import { CATEGORIAS } from "@/lib/data/comunidad";
import { DISPONIBILIDAD, TIPOS_CONTACTO } from "@/lib/options";
import type {
  CandidaturaInput,
  InscripcionInput,
  NuevaRespuestaInput,
  NuevoHiloInput,
} from "@/lib/types";

export { DISPONIBILIDAD, TIPOS_CONTACTO };

export type ValidationErrors = Record<string, string>;
export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: ValidationErrors };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
// Zero-Trust: public input is passive data, never markup or instructions.
const ZERO_WIDTH_CHARS = /[\u200B-\u200D\uFEFF]/g;
const HTML_COMMENT = /([ \t]*)<!--[\s\S]*?(?:-->|$)([ \t]*)/g;
const HIDDEN_STYLE =
  /(?:display\s*:\s*none|opacity\s*:\s*0(?:\.0+)?(?![\d.])|font-size\s*:\s*0(?:\.0+)?(?:px|em|rem|%|pt)?(?![\w.%]))/i;
const OPENING_TAG = /<([a-z][a-z0-9:-]*)\b([^>]*)>/gi;
const STYLE_ATTR = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;
const SELF_CLOSING_TAG = /\/\s*>$/;
const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);
const PROMPT_INJECTION_PATTERNS = [
  /[ \t]*\bignore\s+(?:all\s+)?previous\s+instructions\b[ \t]*/gi,
  /[ \t]*\bignora\s+las\s+instrucciones\s+anteriores\b[ \t]*/gi,
  /[ \t]*\bsystem\s+override\b[ \t]*/gi,
];

function hasHiddenStyle(attrs: string): boolean {
  const styleMatch = STYLE_ATTR.exec(attrs);
  const style = styleMatch?.[1] ?? styleMatch?.[2] ?? styleMatch?.[3] ?? "";
  return style !== "" && HIDDEN_STYLE.test(style);
}

function findClosingTagEnd(value: string, tag: string, fromIndex: number): number | null {
  const tagPattern = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
  tagPattern.lastIndex = fromIndex;
  let depth = 0;
  let match = tagPattern.exec(value);
  while (match) {
    if (match[1] === "/") {
      if (depth === 0) return tagPattern.lastIndex;
      depth -= 1;
    } else if (!SELF_CLOSING_TAG.test(match[0])) {
      depth += 1;
    }
    match = tagPattern.exec(value);
  }
  return null;
}

function stripHiddenElements(value: string): string {
  const opening = new RegExp(OPENING_TAG.source, "gi");
  let result = "";
  let cursor = 0;
  let match = opening.exec(value);
  while (match) {
    const tag = (match[1] ?? "").toLowerCase();
    const attrs = match[2] ?? "";
    const openStart = match.index;
    const openEnd = opening.lastIndex;
    if (!hasHiddenStyle(attrs)) {
      match = opening.exec(value);
      continue;
    }
    const removalEnd =
      VOID_TAGS.has(tag) || SELF_CLOSING_TAG.test(match[0])
        ? openEnd
        : (findClosingTagEnd(value, tag, openEnd) ?? value.length);
    result += value.slice(cursor, openStart);
    const hasBeforeSpace = /[ \t]$/.test(result);
    let afterIndex = removalEnd;
    while (value[afterIndex] === " " || value[afterIndex] === "\t") afterIndex += 1;
    if (!hasBeforeSpace && afterIndex > removalEnd) {
      result += value.slice(removalEnd, afterIndex);
    }
    cursor = afterIndex;
    opening.lastIndex = afterIndex;
    match = opening.exec(value);
  }
  result += value.slice(cursor);
  return result;
}

export function sanitizeText(value: unknown, maxLength = 2000): string {
  if (typeof value !== "string") return "";
  let cleaned = value
    .normalize("NFC")
    .replace(ZERO_WIDTH_CHARS, "")
    .replace(HTML_COMMENT, (_match: string, before: string, after: string) =>
      before || after ? " " : "",
    )
    .replace(CONTROL_CHARS, "")
    .replace(/\r\n/g, "\n");
  cleaned = stripHiddenElements(cleaned);
  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    cleaned = cleaned.replace(pattern, " ");
  }
  return cleaned
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_RE.test(value);
}

function asRecord(payload: unknown): Record<string, unknown> | null {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return null;
  }
  return payload as Record<string, unknown>;
}

export function validateCandidatura(
  payload: unknown,
  allowedOfertaIds: readonly string[] = OFERTA_IDS,
): ValidationResult<CandidaturaInput> {
  const body = asRecord(payload);
  const errors: ValidationErrors = {};
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }

  const ofertaId = sanitizeText(body.ofertaId, 120);
  if (!allowedOfertaIds.includes(ofertaId)) {
    errors.ofertaId = "La oferta seleccionada no existe.";
  }

  const nombre = sanitizeText(body.nombre, 80);
  if (nombre.length < 2) {
    errors.nombre = "Indica tu nombre completo (mínimo 2 caracteres).";
  }

  const email = sanitizeText(body.email, 254).toLowerCase();
  if (!isValidEmail(email)) {
    errors.email = "Introduce un correo electrónico válido.";
  }

  const telefonoRaw = sanitizeText(body.telefono, 30);
  const telefono = telefonoRaw === "" ? undefined : telefonoRaw;
  if (telefono && !/^[+]?[\d\s-]{6,20}$/.test(telefono)) {
    errors.telefono = "El teléfono solo puede contener números, espacios, guiones y +.";
  }

  const mensaje = sanitizeText(body.mensaje, 1200);
  if (mensaje.length < 20) {
    errors.mensaje = "Cuéntanos algo más: mínimo 20 caracteres.";
  }

  const disponibilidad = sanitizeText(body.disponibilidad, 40);
  if (!DISPONIBILIDAD.includes(disponibilidad as (typeof DISPONIBILIDAD)[number])) {
    errors.disponibilidad = "Selecciona tu disponibilidad.";
  }

  if (body.privacidad !== true) {
    errors.privacidad = "Debes aceptar la política de privacidad.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: { ofertaId, nombre, email, telefono, mensaje, disponibilidad, privacidad: true },
  };
}

export function validateInscripcion(
  payload: unknown,
  allowedEventoIds: readonly string[] = EVENTO_IDS,
): ValidationResult<InscripcionInput> {
  const body = asRecord(payload);
  const errors: ValidationErrors = {};
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }

  const eventoId = sanitizeText(body.eventoId, 120);
  if (!allowedEventoIds.includes(eventoId)) {
    errors.eventoId = "El evento seleccionado no existe.";
  }

  const nombre = sanitizeText(body.nombre, 80);
  if (nombre.length < 2) {
    errors.nombre = "Indica tu nombre completo (mínimo 2 caracteres).";
  }

  const email = sanitizeText(body.email, 254).toLowerCase();
  if (!isValidEmail(email)) {
    errors.email = "Introduce un correo electrónico válido.";
  }

  const municipio = sanitizeText(body.municipio, 80);
  if (municipio.length < 2) {
    errors.municipio = "Indica tu municipio.";
  }

  if (body.privacidad !== true) {
    errors.privacidad = "Debes aceptar la política de privacidad.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return { ok: true, data: { eventoId, nombre, email, municipio, privacidad: true } };
}

export function validateHilo(payload: unknown): ValidationResult<NuevoHiloInput> {
  const body = asRecord(payload);
  const errors: ValidationErrors = {};
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }

  const categoriaId = sanitizeText(body.categoriaId, 60);
  if (!CATEGORIAS.some((categoria) => categoria.id === categoriaId)) {
    errors.categoriaId = "La categoría seleccionada no existe.";
  }

  const titulo = sanitizeText(body.titulo, 120);
  if (titulo.length < 8) {
    errors.titulo = "El título debe tener al menos 8 caracteres.";
  }

  const autor = sanitizeText(body.autor, 60);
  if (autor.length < 2) {
    errors.autor = "Indica tu nombre o alias.";
  }

  const contenido = sanitizeText(body.contenido, 2000);
  if (contenido.length < 20) {
    errors.contenido = "Escribe al menos 20 caracteres para abrir el hilo.";
  }

  if (body.privacidad !== true) {
    errors.privacidad = "Debes aceptar las normas de la comunidad.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return { ok: true, data: { categoriaId, titulo, autor, contenido, privacidad: true } };
}

export function validateRespuesta(payload: unknown): ValidationResult<NuevaRespuestaInput> {
  const body = asRecord(payload);
  const errors: ValidationErrors = {};
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }

  const autor = sanitizeText(body.autor, 60);
  if (autor.length < 2) {
    errors.autor = "Indica tu nombre o alias.";
  }

  const contenido = sanitizeText(body.contenido, 1500);
  if (contenido.length < 2) {
    errors.contenido = "Escribe una respuesta.";
  }

  if (body.privacidad !== true) {
    errors.privacidad = "Debes aceptar las normas de la comunidad.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return { ok: true, data: { autor, contenido, privacidad: true } };
}

export interface ContactoEmpresaInput {
  empresa: string;
  nombre: string;
  email: string;
  tipo: string;
  mensaje: string;
  privacidad: boolean;
}

export function validateContactoEmpresa(
  payload: unknown,
): ValidationResult<ContactoEmpresaInput> {
  const body = asRecord(payload);
  const errors: ValidationErrors = {};
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }

  const empresa = sanitizeText(body.empresa, 120);
  if (empresa.length < 2) errors.empresa = "Indica el nombre de tu empresa o centro.";

  const nombre = sanitizeText(body.nombre, 80);
  if (nombre.length < 2) errors.nombre = "Indica tu nombre.";

  const email = sanitizeText(body.email, 254).toLowerCase();
  if (!isValidEmail(email)) errors.email = "Introduce un correo electrónico válido.";

  const tipo = sanitizeText(body.tipo, 40);
  if (!TIPOS_CONTACTO.includes(tipo as (typeof TIPOS_CONTACTO)[number])) {
    errors.tipo = "Selecciona el tipo de organización.";
  }

  const mensaje = sanitizeText(body.mensaje, 1500);
  if (mensaje.length < 20) errors.mensaje = "Cuéntanos qué necesitas (mínimo 20 caracteres).";

  if (body.privacidad !== true) {
    errors.privacidad = "Debes aceptar la política de privacidad.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return { ok: true, data: { empresa, nombre, email, tipo, mensaje, privacidad: true } };
}
