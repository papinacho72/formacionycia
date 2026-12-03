/**
 * Associate portal domain types and closed option lists.
 * Pure module: safe to import from client components.
 *
 * This is the second private role of the platform (empresas y centros). It is
 * intentionally separate from the student domain (`student-*.ts`): different
 * cookie, different session purpose and different persistence tables.
 */

export const MUNICIPIOS_ASOCIADO = [
  "Valdemorillo",
  "Villanueva de la Cañada",
  "El Escorial",
  "Colmenarejo",
  "Majadahonda",
  "Madrid",
  "Remoto",
] as const;

export type MunicipioAsociado = (typeof MUNICIPIOS_ASOCIADO)[number];

export const TIPOS_ENTIDAD = [
  "Empresa acogedora / empleadora",
  "Centro formativo / Academia",
  "Empresa cliente FUNDAE",
] as const;

export type TipoEntidad = (typeof TIPOS_ENTIDAD)[number];

export const MODALIDADES_COLABORACION = [
  "Prácticas con convenio",
  "Empleo junior",
  "Formación FUNDAE",
  "Retos y proyectos",
] as const;

export type ModalidadColaboracion = (typeof MODALIDADES_COLABORACION)[number];

export const CONVENIO_ESTADOS = ["pending", "active", "suspended"] as const;

export type ConvenioStatus = (typeof CONVENIO_ESTADOS)[number];

export const CONVENIO_LABEL: Record<ConvenioStatus, string> = {
  pending: "En validación",
  active: "Asociado activo",
  suspended: "Convenio suspendido",
};

export const ASOCIADO_STATUSES = ["active", "suspended", "deleted"] as const;

export type AsociadoStatus = (typeof ASOCIADO_STATUSES)[number];

export const OFERTA_ESTADOS = ["draft", "review", "published", "closed"] as const;

export type OfertaEstado = (typeof OFERTA_ESTADOS)[number];

export const OFERTA_ESTADO_LABEL: Record<OfertaEstado, string> = {
  draft: "Borrador",
  review: "En revisión",
  published: "Publicada",
  closed: "Cerrada",
};

export const PROGRAMA_ALUMNO = ["Convenio de prácticas", "Formación FUNDAE"] as const;

export type ProgramaAlumno = (typeof PROGRAMA_ALUMNO)[number];

export const ALUMNO_ESTADOS = ["active", "completed", "paused"] as const;

export type AlumnoEstado = (typeof ALUMNO_ESTADOS)[number];

export const ALUMNO_ESTADO_LABEL: Record<AlumnoEstado, string> = {
  active: "En curso",
  completed: "Completado",
  paused: "En pausa",
};

export const FORMACION_ESTADOS = ["planned", "in_progress", "completed"] as const;

export type FormacionEstado = (typeof FORMACION_ESTADOS)[number];

export const FORMACION_ESTADO_LABEL: Record<FormacionEstado, string> = {
  planned: "Programada",
  in_progress: "En curso",
  completed: "Completada",
};

export const RGPD_ASOCIADO_VERSION = "2026-01";

export interface Associate {
  id: string;
  razonSocial: string;
  nombreComercial: string;
  cif: string;
  tipoEntidad: string;
  municipio: string;
  personaContacto: string;
  email: string;
  telefono: string;
  passwordHash: string;
  modalidades: string[];
  sede: string;
  aulas: number;
  convenioStatus: ConvenioStatus;
  status: AsociadoStatus;
  sessionVersion: number;
  lastLoginAt: string | null;
  rgpdAcceptedAt: string;
  rgpdVersion: string;
  createdAt: string;
  updatedAt: string;
}

/** Associate shape safe to send to the browser. Never includes the password hash. */
export interface PublicAssociate {
  id: string;
  razonSocial: string;
  nombreComercial: string;
  cif: string;
  tipoEntidad: string;
  municipio: string;
  personaContacto: string;
  email: string;
  telefono: string;
  modalidades: string[];
  sede: string;
  aulas: number;
  convenioStatus: ConvenioStatus;
  status: AsociadoStatus;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AssociateOffer {
  id: string;
  associateId: string;
  titulo: string;
  municipio: string;
  modalidad: string;
  tipo: string;
  area: string;
  duracion: string;
  jornada: string;
  incorporacion: string;
  compensacion: string;
  descripcion: string;
  responsabilidades: string[];
  requisitos: string[];
  plazas: number;
  estado: OfertaEstado;
  createdAt: string;
  updatedAt: string;
}

export interface AssociateTrainee {
  id: string;
  associateId: string;
  studentName: string;
  studentEmail: string;
  programa: string;
  routeSlug: string;
  groupName: string;
  hours: number;
  progress: number;
  status: AlumnoEstado;
  startDate: string;
  endDate: string;
  tutor: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssociateTraining {
  id: string;
  associateId: string;
  title: string;
  groupName: string;
  hours: number;
  participants: number;
  bonified: boolean;
  status: FormacionEstado;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssociateCandidate {
  id: string;
  offerId: string;
  name: string;
  email: string;
  availability: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface AssociateDashboard {
  associate: PublicAssociate;
  offers: AssociateOffer[];
  trainees: AssociateTrainee[];
  trainings: AssociateTraining[];
  candidates: AssociateCandidate[];
}

export interface RegistroAsociadoInput {
  razonSocial: string;
  nombreComercial: string;
  cif: string;
  tipoEntidad: TipoEntidad;
  municipio: MunicipioAsociado;
  personaContacto: string;
  email: string;
  telefono: string;
  password: string;
  modalidades: ModalidadColaboracion[];
  sede: string;
  aulas: number;
  rgpd: true;
}

export interface LoginAsociadoInput {
  email: string;
  password: string;
}

export interface FichaAsociadoInput {
  razonSocial: string;
  nombreComercial: string;
  cif: string;
  tipoEntidad: TipoEntidad;
  municipio: MunicipioAsociado;
  personaContacto: string;
  telefono: string;
  modalidades: ModalidadColaboracion[];
  sede: string;
  aulas: number;
}

export interface OfertaAsociadaInput {
  titulo: string;
  municipio: MunicipioAsociado;
  modalidad: string;
  tipo: string;
  area: string;
  duracion: string;
  jornada: string;
  incorporacion: string;
  compensacion: string;
  descripcion: string;
  responsabilidades: string[];
  requisitos: string[];
  plazas: number;
}

export function toPublicAssociate(associate: Associate): PublicAssociate {
  return {
    id: associate.id,
    razonSocial: associate.razonSocial,
    nombreComercial: associate.nombreComercial,
    cif: associate.cif,
    tipoEntidad: associate.tipoEntidad,
    municipio: associate.municipio,
    personaContacto: associate.personaContacto,
    email: associate.email,
    telefono: associate.telefono,
    modalidades: associate.modalidades,
    sede: associate.sede,
    aulas: associate.aulas,
    convenioStatus: associate.convenioStatus,
    status: associate.status,
    lastLoginAt: associate.lastLoginAt,
    createdAt: associate.createdAt,
  };
}

export function associateDisplayName(associate: Pick<Associate, "nombreComercial" | "razonSocial">): string {
  return associate.nombreComercial.trim() || associate.razonSocial.trim();
}
