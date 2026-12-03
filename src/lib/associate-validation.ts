import {
  MODALIDADES_COLABORACION,
  MUNICIPIOS_ASOCIADO,
  TIPOS_ENTIDAD,
  type FichaAsociadoInput,
  type LoginAsociadoInput,
  type ModalidadColaboracion,
  type MunicipioAsociado,
  type OfertaAsociadaInput,
  type RegistroAsociadoInput,
  type TipoEntidad,
} from "@/lib/associate-types";
import type { Area, Modalidad, TipoOferta } from "@/lib/types";
import {
  isValidEmail,
  sanitizeText,
  type ValidationErrors,
  type ValidationResult,
} from "@/lib/validation";

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 200;
const AULAS_MAX = 50;

const MODALIDADES_OFERTA: readonly Modalidad[] = ["Presencial", "Híbrido", "Remoto"];
const TIPOS_OFERTA: readonly TipoOferta[] = [
  "Prácticas curriculares",
  "Prácticas extracurriculares",
  "Contrato formación",
  "Junior",
];
const AREAS_OFERTA: readonly Area[] = [
  "Desarrollo Web & IA",
  "Data Science",
  "Ciberseguridad",
  "Diseño Digital",
];

function asRecord(payload: unknown): Record<string, unknown> | null {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return null;
  }
  return payload as Record<string, unknown>;
}

function isMunicipio(value: string): value is MunicipioAsociado {
  return MUNICIPIOS_ASOCIADO.includes(value as MunicipioAsociado);
}

function isTipoEntidad(value: string): value is TipoEntidad {
  return TIPOS_ENTIDAD.includes(value as TipoEntidad);
}

function parseModalidades(value: unknown, errors: ValidationErrors): ModalidadColaboracion[] {
  if (!Array.isArray(value)) {
    errors.modalidades = "Selecciona al menos una modalidad de colaboración.";
    return [];
  }

  const modalidades: ModalidadColaboracion[] = [];
  for (const item of value) {
    const clean = sanitizeText(item, 60);
    if (!MODALIDADES_COLABORACION.includes(clean as ModalidadColaboracion)) {
      errors.modalidades = "Alguna de las modalidades seleccionadas no es válida.";
      return [];
    }
    if (!modalidades.includes(clean as ModalidadColaboracion)) {
      modalidades.push(clean as ModalidadColaboracion);
    }
  }

  if (modalidades.length === 0) {
    errors.modalidades = "Selecciona al menos una modalidad de colaboración.";
  }
  return modalidades;
}

function parseCif(value: unknown, errors: ValidationErrors): string {
  const cif = sanitizeText(value, 20).toUpperCase().replace(/\s+/g, "");
  if (!/^[A-Z0-9][A-Z0-9-]{7,14}$/.test(cif)) {
    errors.cif = "Introduce un CIF/NIF válido (por ejemplo B12345678).";
    return "";
  }
  return cif;
}

function parsePassword(value: unknown, errors: ValidationErrors): string {
  if (typeof value !== "string") {
    errors.password = "Crea una contraseña.";
    return "";
  }
  if (value.length < PASSWORD_MIN) {
    errors.password = `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres.`;
    return "";
  }
  if (value.length > PASSWORD_MAX) {
    errors.password = "La contraseña es demasiado larga.";
    return "";
  }
  if (!/[A-Za-zÀ-ÿ]/.test(value) || !/\d/.test(value)) {
    errors.password = "La contraseña debe incluir al menos una letra y un número.";
    return "";
  }
  return value;
}

function parseTelefono(value: unknown, errors: ValidationErrors): string {
  const telefono = sanitizeText(value, 30);
  if (!telefono) return "";
  if (!/^[+]?[\d\s-]{6,20}$/.test(telefono)) {
    errors.telefono = "El teléfono solo puede contener números, espacios, guiones y +.";
    return "";
  }
  return telefono;
}

function parseAulas(value: unknown, errors: ValidationErrors): number {
  if (value === undefined || value === null || value === "") return 0;
  const aulas = typeof value === "number" ? value : Number(sanitizeText(value, 10));
  if (!Number.isInteger(aulas) || aulas < 0 || aulas > AULAS_MAX) {
    errors.aulas = `Indica un número de aulas entre 0 y ${AULAS_MAX}.`;
    return 0;
  }
  return aulas;
}

function parseEmpresaFields(
  body: Record<string, unknown>,
  errors: ValidationErrors,
): Omit<FichaAsociadoInput, "telefono" | "modalidades" | "sede" | "aulas"> {
  const razonSocial = sanitizeText(body.razonSocial, 120);
  if (razonSocial.length < 2) {
    errors.razonSocial = "Indica la razón social de la entidad.";
  }

  const nombreComercial = sanitizeText(body.nombreComercial, 120) || razonSocial;
  const cif = parseCif(body.cif, errors);

  const tipoEntidad = sanitizeText(body.tipoEntidad, 60);
  if (!isTipoEntidad(tipoEntidad)) errors.tipoEntidad = "Selecciona el tipo de entidad.";

  const municipio = sanitizeText(body.municipio, 60);
  if (!isMunicipio(municipio)) errors.municipio = "Selecciona el municipio de la sede.";

  const personaContacto = sanitizeText(body.personaContacto, 80);
  if (personaContacto.length < 3) {
    errors.personaContacto = "Indica la persona de contacto.";
  }

  return {
    razonSocial,
    nombreComercial,
    cif,
    tipoEntidad: tipoEntidad as TipoEntidad,
    municipio: municipio as MunicipioAsociado,
    personaContacto,
  };
}

export function validateRegistroAsociado(
  payload: unknown,
): ValidationResult<RegistroAsociadoInput> {
  const body = asRecord(payload);
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }
  const errors: ValidationErrors = {};

  const corporate = parseEmpresaFields(body, errors);

  const email = sanitizeText(body.email, 254).toLowerCase();
  if (!isValidEmail(email)) errors.email = "Introduce un correo corporativo válido.";

  const password = parsePassword(body.password, errors);
  const telefono = parseTelefono(body.telefono, errors);
  const modalidades = parseModalidades(body.modalidades, errors);
  const sede = sanitizeText(body.sede, 200);
  const aulas = parseAulas(body.aulas, errors);

  if (body.rgpd !== true) {
    errors.rgpd = "Debes aceptar la política de privacidad para solicitar el alta.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      ...corporate,
      email,
      telefono,
      password,
      modalidades,
      sede,
      aulas,
      rgpd: true,
    },
  };
}

export function validateLoginAsociado(
  payload: unknown,
): ValidationResult<LoginAsociadoInput> {
  const body = asRecord(payload);
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }
  const errors: ValidationErrors = {};

  const email = sanitizeText(body.email, 254).toLowerCase();
  if (!isValidEmail(email)) errors.email = "Introduce tu correo corporativo.";

  const password = typeof body.password === "string" ? body.password : "";
  if (password.length === 0) errors.password = "Introduce tu contraseña.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return { ok: true, data: { email, password } };
}

export function validateFichaAsociado(payload: unknown): ValidationResult<FichaAsociadoInput> {
  const body = asRecord(payload);
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }
  const errors: ValidationErrors = {};

  const corporate = parseEmpresaFields(body, errors);
  const telefono = parseTelefono(body.telefono, errors);
  const modalidades = parseModalidades(body.modalidades, errors);
  const sede = sanitizeText(body.sede, 200);
  const aulas = parseAulas(body.aulas, errors);

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: { ...corporate, telefono, modalidades, sede, aulas },
  };
}

function parseList(value: unknown, max: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  const items: string[] = [];
  for (const raw of value) {
    const clean = sanitizeText(raw, maxLength);
    if (clean) items.push(clean);
    if (items.length >= max) break;
  }
  return items;
}

export function validateOfertaAsociada(
  payload: unknown,
): ValidationResult<OfertaAsociadaInput> {
  const body = asRecord(payload);
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }
  const errors: ValidationErrors = {};

  const titulo = sanitizeText(body.titulo, 120);
  if (titulo.length < 5) errors.titulo = "El título debe tener al menos 5 caracteres.";

  const municipio = sanitizeText(body.municipio, 60);
  if (!isMunicipio(municipio)) errors.municipio = "Selecciona el municipio.";

  const modalidad = sanitizeText(body.modalidad, 40);
  if (!MODALIDADES_OFERTA.includes(modalidad as Modalidad)) {
    errors.modalidad = "Selecciona la modalidad.";
  }

  const tipo = sanitizeText(body.tipo, 60);
  if (!TIPOS_OFERTA.includes(tipo as TipoOferta)) errors.tipo = "Selecciona el tipo de oferta.";

  const area = sanitizeText(body.area, 60);
  if (!AREAS_OFERTA.includes(area as Area)) errors.area = "Selecciona el área.";

  const duracion = sanitizeText(body.duracion, 80);
  if (!duracion) errors.duracion = "Indica la duración.";

  const jornada = sanitizeText(body.jornada, 100);
  if (!jornada) errors.jornada = "Indica la jornada.";

  const incorporacion = sanitizeText(body.incorporacion, 80);
  if (!incorporacion) errors.incorporacion = "Indica la fecha o ventana de incorporación.";

  const compensacion = sanitizeText(body.compensacion, 100);
  if (!compensacion) errors.compensacion = "Indica la compensación o bolsa.";

  const descripcion = sanitizeText(body.descripcion, 2000);
  if (descripcion.length < 40) {
    errors.descripcion = "Describe la vacante con al menos 40 caracteres.";
  }

  const responsabilidades = parseList(body.responsabilidades, 10, 200);
  const requisitos = parseList(body.requisitos, 10, 200);

  const plazasRaw = body.plazas;
  const plazas = typeof plazasRaw === "number" ? plazasRaw : Number(sanitizeText(plazasRaw, 5));
  if (!Number.isInteger(plazas) || plazas < 1 || plazas > 20) {
    errors.plazas = "Indica entre 1 y 20 plazas.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      titulo,
      municipio: municipio as MunicipioAsociado,
      modalidad,
      tipo,
      area,
      duracion,
      jornada,
      incorporacion,
      compensacion,
      descripcion,
      responsabilidades,
      requisitos,
      plazas,
    },
  };
}
