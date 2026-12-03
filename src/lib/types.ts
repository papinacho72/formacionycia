export type Municipio =
  | "Valdemorillo"
  | "Villanueva de la Cañada"
  | "El Escorial"
  | "Colmenarejo"
  | "Majadahonda"
  | "Madrid / Remoto";

export type Modalidad = "Presencial" | "Híbrido" | "Remoto";

export type TipoOferta =
  | "Prácticas curriculares"
  | "Prácticas extracurriculares"
  | "Contrato formación"
  | "Junior";

export type Area =
  | "Desarrollo Web & IA"
  | "Data Science"
  | "Ciberseguridad"
  | "Diseño Digital";

export type EmpresaTipo =
  | "Centro formativo"
  | "Estudio digital"
  | "Startup"
  | "Pyme local"
  | "Consultora"
  | "Industria"
  | "Entidad asociada";

export interface Oferta {
  id: string;
  titulo: string;
  empresa: string;
  empresaTipo: EmpresaTipo;
  municipio: Municipio;
  modalidad: Modalidad;
  tipo: TipoOferta;
  area: Area;
  duracion: string;
  jornada: string;
  incorporacion: string;
  compensacion: string;
  descripcion: string;
  responsabilidades: string[];
  requisitos: string[];
  extras: string[];
  publicada: string;
  plazas: number;
  destacada?: boolean;
}

export type EventoFormato = "Presencial" | "Online" | "Híbrido";

export interface Evento {
  id: string;
  titulo: string;
  tipo: "Meetup" | "Taller" | "Hackathon" | "Charla" | "Feria";
  fecha: string;
  hora: string;
  duracion: string;
  formato: EventoFormato;
  lugar: string;
  municipio: Municipio;
  ponentes: string[];
  descripcion: string;
  programa: string[];
  plazas: number;
  plazasLibres: number;
  nivel: "Principiante" | "Intermedio" | "Todos los niveles";
  precio: "Gratis";
  destacado?: boolean;
}

export interface ModuloRuta {
  titulo: string;
  descripcion: string;
  entregable: string;
  duracion: string;
}

export interface RutaFormativa {
  slug: string;
  titulo: string;
  area: Area;
  resumen: string;
  descripcion: string;
  nivel: "Desde cero" | "Intermedio" | "Avanzado";
  duracion: string;
  horas: number;
  herramientaClave: string[];
  resultados: string[];
  modulos: ModuloRuta[];
  proyectoFinal: string;
  requisitos: string;
  accent: "accent" | "cobalt" | "slate" | "ink";
}

export interface RespuestaForo {
  id: string;
  autor: string;
  rol: string;
  contenido: string;
  fecha: string;
}

export interface HiloForo {
  id: string;
  categoriaId: string;
  titulo: string;
  autor: string;
  rol: string;
  contenido: string;
  fecha: string;
  vistas: number;
  fijado?: boolean;
  respuestas: RespuestaForo[];
}

export interface CategoriaForo {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
}

export interface Testimonio {
  nombre: string;
  edad: number;
  municipio: Municipio;
  antes: string;
  ahora: string;
  cita: string;
  ruta: string;
}

export interface Metrica {
  valor: string;
  etiqueta: string;
  detalle: string;
}

export interface FaqItem {
  pregunta: string;
  respuesta: string;
}

export interface Aliado {
  nombre: string;
  tipo: "Centro formativo" | "Empresa" | "Institución";
  municipio: Municipio;
  aporta: string;
}

export interface ConvenioModalidad {
  id: string;
  nombre: string;
  para: string;
  descripcion: string;
  pasos: string[];
  compromiso: string;
}

export interface CandidaturaInput {
  ofertaId: string;
  nombre: string;
  email: string;
  telefono?: string;
  mensaje: string;
  disponibilidad: string;
  privacidad: boolean;
}

export interface InscripcionInput {
  eventoId: string;
  nombre: string;
  email: string;
  municipio: string;
  privacidad: boolean;
}

export interface NuevoHiloInput {
  categoriaId: string;
  titulo: string;
  autor: string;
  contenido: string;
  privacidad: boolean;
}

export interface NuevaRespuestaInput {
  autor: string;
  contenido: string;
  privacidad: boolean;
}
