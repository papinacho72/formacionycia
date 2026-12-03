import {
  AREAS_INTERES,
  MUNICIPIOS_ALUMNO,
  NIVELES_ALUMNO,
  PERFILES_ALUMNO,
  type AreaInteres,
  type LoginAlumnoInput,
  type NivelAlumno,
  type PerfilAlumno,
  type PerfilAlumnoInput,
  type MunicipioAlumno,
  type RegistroAlumnoInput,
} from "@/lib/student-types";
import {
  isValidEmail,
  sanitizeText,
  type ValidationErrors,
  type ValidationResult,
} from "@/lib/validation";

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 200;

function asRecord(payload: unknown): Record<string, unknown> | null {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return null;
  }
  return payload as Record<string, unknown>;
}

function isMunicipio(value: string): value is MunicipioAlumno {
  return MUNICIPIOS_ALUMNO.includes(value as MunicipioAlumno);
}

function isPerfil(value: string): value is PerfilAlumno {
  return PERFILES_ALUMNO.includes(value as PerfilAlumno);
}

function isNivel(value: string): value is NivelAlumno {
  return NIVELES_ALUMNO.includes(value as NivelAlumno);
}

function parseAreas(value: unknown, errors: ValidationErrors): AreaInteres[] | null {
  if (!Array.isArray(value)) {
    errors.areas = "Selecciona al menos un área de interés.";
    return null;
  }

  const areas: AreaInteres[] = [];
  for (const item of value) {
    const clean = sanitizeText(item, 60);
    if (!AREAS_INTERES.includes(clean as AreaInteres)) {
      errors.areas = "Alguna de las áreas seleccionadas no es válida.";
      return null;
    }
    if (!areas.includes(clean as AreaInteres)) areas.push(clean as AreaInteres);
  }

  if (areas.length === 0) {
    errors.areas = "Selecciona al menos un área de interés.";
    return null;
  }
  return areas;
}

function parseProfileUrl(
  value: unknown,
  kind: "github" | "linkedin",
  errors: ValidationErrors,
): string {
  const raw = sanitizeText(value, 200);
  if (!raw) return "";

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    errors[kind] = "Introduce una URL completa que empiece por https://.";
    return "";
  }

  const host = url.host.replace(/^www\./, "").toLowerCase();
  const expected = kind === "github" ? "github.com" : "linkedin.com";
  if (url.protocol !== "https:" || host !== expected || url.pathname.length < 2) {
    errors[kind] =
      kind === "github"
        ? "Usa una URL de GitHub: https://github.com/tu-usuario."
        : "Usa una URL de LinkedIn: https://www.linkedin.com/in/tu-usuario.";
    return "";
  }

  return url.toString();
}

function parsePassword(value: unknown, errors: ValidationErrors): string {
  if (typeof value !== "string") {
    errors.password = "Crea una contraseña.";
    return "";
  }
  const password = value;
  if (password.length < PASSWORD_MIN) {
    errors.password = `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres.`;
    return "";
  }
  if (password.length > PASSWORD_MAX) {
    errors.password = "La contraseña es demasiado larga.";
    return "";
  }
  if (!/[A-Za-zÀ-ÿ]/.test(password) || !/\d/.test(password)) {
    errors.password = "La contraseña debe incluir al menos una letra y un número.";
    return "";
  }
  return password;
}

export function validateRegistroAlumno(
  payload: unknown,
): ValidationResult<RegistroAlumnoInput> {
  const body = asRecord(payload);
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }
  const errors: ValidationErrors = {};

  const fullName = sanitizeText(body.fullName ?? body.nombre, 80);
  if (fullName.length < 3 || !fullName.includes(" ")) {
    errors.fullName = "Indica tu nombre y apellidos.";
  }

  const email = sanitizeText(body.email, 254).toLowerCase();
  if (!isValidEmail(email)) errors.email = "Introduce un correo electrónico válido.";

  const password = parsePassword(body.password, errors);

  const municipality = sanitizeText(body.municipality, 60);
  if (!isMunicipio(municipality)) errors.municipality = "Selecciona tu municipio.";

  const profile = sanitizeText(body.profile, 60);
  if (!isPerfil(profile)) errors.profile = "Selecciona tu perfil.";

  const level = sanitizeText(body.level, 60);
  if (!isNivel(level)) errors.level = "Selecciona tu nivel.";

  const areas = parseAreas(body.areas, errors);
  const bio = sanitizeText(body.bio, 600);
  const github = parseProfileUrl(body.github, "github", errors);
  const linkedin = parseProfileUrl(body.linkedin, "linkedin", errors);

  if (body.rgpd !== true) {
    errors.rgpd = "Debes aceptar la política de privacidad para crear tu cuenta.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      fullName,
      email,
      password,
      municipality: municipality as MunicipioAlumno,
      profile: profile as PerfilAlumno,
      level: level as NivelAlumno,
      areas: areas ?? [],
      bio,
      github,
      linkedin,
      rgpd: true,
    },
  };
}

export function validateLoginAlumno(payload: unknown): ValidationResult<LoginAlumnoInput> {
  const body = asRecord(payload);
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }
  const errors: ValidationErrors = {};

  const email = sanitizeText(body.email, 254).toLowerCase();
  if (!isValidEmail(email)) errors.email = "Introduce tu correo electrónico.";

  const password = typeof body.password === "string" ? body.password : "";
  if (password.length === 0) errors.password = "Introduce tu contraseña.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return { ok: true, data: { email, password } };
}

export function validatePerfilAlumno(
  payload: unknown,
): ValidationResult<PerfilAlumnoInput> {
  const body = asRecord(payload);
  if (!body) {
    return { ok: false, errors: { _: "El cuerpo de la solicitud no es válido." } };
  }
  const errors: ValidationErrors = {};

  const municipality = sanitizeText(body.municipality, 60);
  if (!isMunicipio(municipality)) errors.municipality = "Selecciona tu municipio.";

  const profile = sanitizeText(body.profile, 60);
  if (!isPerfil(profile)) errors.profile = "Selecciona tu perfil.";

  const level = sanitizeText(body.level, 60);
  if (!isNivel(level)) errors.level = "Selecciona tu nivel.";

  const areas = parseAreas(body.areas, errors);
  const bio = sanitizeText(body.bio, 600);
  const github = parseProfileUrl(body.github, "github", errors);
  const linkedin = parseProfileUrl(body.linkedin, "linkedin", errors);

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      municipality: municipality as MunicipioAlumno,
      profile: profile as PerfilAlumno,
      level: level as NivelAlumno,
      areas: areas ?? [],
      bio,
      github,
      linkedin,
    },
  };
}
