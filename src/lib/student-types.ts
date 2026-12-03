/**
 * Student portal domain types and closed option lists.
 * Pure module: safe to import from client components.
 */

export const MUNICIPIOS_ALUMNO = [
  "Valdemorillo",
  "Villanueva de la Cañada",
  "El Escorial",
  "Colmenarejo",
  "Majadahonda",
  "Madrid",
  "Remoto",
] as const;

export type MunicipioAlumno = (typeof MUNICIPIOS_ALUMNO)[number];

export const PERFILES_ALUMNO = [
  "Estudiante",
  "En reconversión",
  "Junior",
  "Profesional",
] as const;

export type PerfilAlumno = (typeof PERFILES_ALUMNO)[number];

export const NIVELES_ALUMNO = ["Desde cero", "Intermedio", "Avanzado"] as const;

export type NivelAlumno = (typeof NIVELES_ALUMNO)[number];

export const AREAS_INTERES = [
  "IA Aplicada",
  "Desarrollo con IA",
  "Data Science",
  "Ciberseguridad",
] as const;

export type AreaInteres = (typeof AREAS_INTERES)[number];

export const RGPD_VERSION = "2026-01";

export type StudentStatus = "active" | "suspended" | "deleted";

export interface Student {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  municipality: string;
  profile: string;
  level: string;
  areas: string[];
  bio: string;
  github: string;
  linkedin: string;
  rgpdAcceptedAt: string;
  rgpdVersion: string;
  status: StudentStatus;
  sessionVersion: number;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Student shape safe to send to the browser. Never includes the password hash. */
export interface PublicStudent {
  id: string;
  fullName: string;
  email: string;
  municipality: string;
  profile: string;
  level: string;
  areas: string[];
  bio: string;
  github: string;
  linkedin: string;
  rgpdAcceptedAt: string;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface StudentCourse {
  id: string;
  studentId: string;
  routeSlug: string;
  groupName: string;
  progress: number;
  status: "active" | "completed" | "paused";
  enrolledAt: string;
  updatedAt: string;
}

export interface StudentEventRegistration {
  id: string;
  studentId: string;
  eventoId: string;
  status: string;
  createdAt: string;
}

export interface StudentApplication {
  id: string;
  studentId: string;
  ofertaId: string;
  status: string;
  createdAt: string;
}

export interface StudentDiploma {
  id: string;
  code: string;
  studentId: string;
  title: string;
  routeSlug: string;
  hours: number;
  level: string;
  issuedBy: string;
  issuedAt: string;
  createdAt: string;
}

export interface StudentDashboard {
  student: PublicStudent;
  courses: StudentCourse[];
  events: StudentEventRegistration[];
  applications: StudentApplication[];
  diplomas: StudentDiploma[];
}

export interface RegistroAlumnoInput {
  fullName: string;
  email: string;
  password: string;
  municipality: MunicipioAlumno;
  profile: PerfilAlumno;
  level: NivelAlumno;
  areas: AreaInteres[];
  bio: string;
  github: string;
  linkedin: string;
  rgpd: true;
}

export interface LoginAlumnoInput {
  email: string;
  password: string;
}

export interface PerfilAlumnoInput {
  municipality: MunicipioAlumno;
  profile: PerfilAlumno;
  level: NivelAlumno;
  areas: AreaInteres[];
  bio: string;
  github: string;
  linkedin: string;
}

export function toPublicStudent(student: Student): PublicStudent {
  return {
    id: student.id,
    fullName: student.fullName,
    email: student.email,
    municipality: student.municipality,
    profile: student.profile,
    level: student.level,
    areas: student.areas,
    bio: student.bio,
    github: student.github,
    linkedin: student.linkedin,
    rgpdAcceptedAt: student.rgpdAcceptedAt,
    lastLoginAt: student.lastLoginAt,
    createdAt: student.createdAt,
  };
}

export function firstName(fullName: string): string {
  const value = fullName.trim();
  if (!value) return "";
  const [first] = value.split(/\s+/);
  return first ?? value;
}
