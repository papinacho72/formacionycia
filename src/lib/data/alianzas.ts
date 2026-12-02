import type { Aliado, ConvenioModalidad, FaqItem } from "@/lib/types";

export const ALIADOS: Aliado[] = [
  {
    nombre: "Web&cia",
    tipo: "Empresa",
    municipio: "Valdemorillo",
    aporta:
      "Estudio de producto digital e ingeniería de IA del ecosistema: prácticas reales de desarrollo fullstack, automatización y agentes, con tutoría de una persona senior.",
  },
  {
    nombre: "Design&cia",
    tipo: "Empresa",
    municipio: "Valdemorillo",
    aporta:
      "Estudio de marca, UX/UI y accesibilidad: mentoría de portfolio, revisión de interfaces y plazas junior de diseño de producto.",
  },
  {
    nombre: "Sierra Data Labs",
    tipo: "Empresa",
    municipio: "Villanueva de la Cañada",
    aporta:
      "Datos abiertos y retos reales de analítica municipal; tutores para la ruta de Data Science.",
  },
  {
    nombre: "Nexo Cloud",
    tipo: "Empresa",
    municipio: "El Escorial",
    aporta:
      "Prácticas de ciberseguridad, laboratorio de incidentes y formación en Microsoft 365.",
  },
  {
    nombre: "Roble Studio",
    tipo: "Empresa",
    municipio: "Colmenarejo",
    aporta:
      "Retos de e-commerce, mentoría en front-end y plazas junior de desarrollo de producto.",
  },
  {
    nombre: "Ayuntamiento de Valdemorillo",
    tipo: "Institución",
    municipio: "Valdemorillo",
    aporta:
      "Sede de eventos, prácticas de digitalización ciudadana y retos de accesibilidad.",
  },
  {
    nombre: "Sierra Verde Cooperativa",
    tipo: "Empresa",
    municipio: "Colmenarejo",
    aporta:
      "Caso real de trazabilidad agroalimentaria para contratos de formación en datos.",
  },
  {
    nombre: "Aula Viva",
    tipo: "Centro formativo",
    municipio: "Villanueva de la Cañada",
    aporta:
      "Producción de contenidos educativos accesibles y prácticas de diseño digital.",
  },
  {
    nombre: "Guadarrama Secure",
    tipo: "Empresa",
    municipio: "Madrid / Remoto",
    aporta:
      "Mentoría SOC, simulacros de incidentes y formación en RGPD aplicado a IA.",
  },
];

export interface BeneficioEmpresa {
  titulo: string;
  descripcion: string;
  detalle: string;
}

export const BENEFICIOS_EMPRESA: BeneficioEmpresa[] = [
  {
    titulo: "Talento junior validado",
    descripcion:
      "No recibes currículums en masa. Recibes tres perfiles preseleccionados con un proyecto revisado y una evaluación de competencias.",
    detalle: "Proceso de selección en 10 días laborables.",
  },
  {
    titulo: "Alianzas abiertas, sin coste",
    descripcion:
      "Centros de FP, academias y pymes de la Sierra Oeste firman un convenio de prácticas abierto, respaldado por la ingeniería de Web&cia y el diseño de Design&cia.",
    detalle: "Compatibilidad con FP dual y prácticas curriculares.",
  },
  {
    titulo: "Formación FUNDAE bonificable",
    descripcion:
      "Programas de IA aplicada, datos y ciberseguridad diseñados para bonificarse con el crédito de formación.",
    detalle: "Gestión documental incluida.",
  },
  {
    titulo: "Marca empleadora local",
    descripcion:
      "Tu empresa aparece en la agenda, en la feria de talento y en los retos del hackathon de la Sierra Oeste.",
    detalle: "Visibilidad ante 1.240 personas de la comunidad.",
  },
];

export const CONVENIOS: ConvenioModalidad[] = [
  {
    id: "practicas",
    nombre: "Convenio de prácticas",
    para: "Centros educativos y academias",
    descripcion:
      "Para ciclos de FP, bootcamps y academias que necesitan plazas de calidad para su alumnado y un interlocutor técnico al otro lado.",
    pasos: [
      "Reunión de 30 minutos para conocer el currículo y los objetivos del alumnado",
      "Firma del convenio marco y del anexo por estudiante",
      "Asignación de tutor de empresa y plan de prácticas con entregables",
      "Seguimiento quincenal y evaluación final conjunta",
    ],
    compromiso: "Una plaza tutelada por cada diez estudiantes propuestos.",
  },
  {
    id: "talento",
    nombre: "Talento junior a medida",
    para: "Pymes y empresas de la sierra",
    descripcion:
      "Nos cuentas el puesto, el stack y el nivel real que necesitas. Preseleccionamos personas de la comunidad que ya han completado una ruta y tienen proyecto publicado.",
    pasos: [
      "Briefing del puesto y rango salarial (no publicamos ofertas sin condiciones)",
      "Preselección de tres perfiles con evaluación técnica",
      "Entrevistas coordinadas en una sola semana",
      "Acompañamiento en la incorporación durante los primeros 90 días",
    ],
    compromiso: "Sin comisión de colocación para pymes de menos de 50 personas.",
  },
  {
    id: "fundae",
    nombre: "Formación corporativa FUNDAE",
    para: "Empresas con plantilla",
    descripcion:
      "Formación aplicada en IA, datos y cumplimiento para tu equipo, bonificable a través del crédito de formación. Presencial en la sierra u online en directo.",
    pasos: [
      "Diagnóstico de necesidades y nivel del equipo",
      "Diseño del itinerario y calendario con entregables",
      "Registro de la acción formativa y documentación FUNDAE",
      "Evaluación de aprendizaje y memoria de resultados",
    ],
    compromiso: "Grupos de 8 a 20 personas y materiales en español.",
  },
  {
    id: "retos",
    nombre: "Retos y patrocinio local",
    para: "Ayuntamientos y empresas",
    descripcion:
      "Propón un problema real para el hackathon o patrocina un taller. Los equipos trabajan con datos y contexto de la Sierra Oeste.",
    pasos: [
      "Definición del reto con datos disponibles y criterio de éxito",
      "Sesión de arranque con los equipos inscritos",
      "Mentoría durante el fin de semana",
      "Presentación de resultados y plan de continuidad",
    ],
    compromiso: "Publicamos los resultados bajo licencia abierta.",
  },
];

export const FUNDAE_PASOS = [
  {
    titulo: "1 · Crédito disponible",
    texto:
      "Comprobamos el crédito de formación de tu empresa a partir de las cotizaciones del año anterior. No necesitas adelantar nada: la bonificación se aplica en los seguros sociales.",
  },
  {
    titulo: "2 · Acción formativa",
    texto:
      "Diseñamos el programa con objetivos medibles, contenidos y evaluación. Lo registramos en la plataforma de FUNDAE dentro de los plazos legales.",
  },
  {
    titulo: "3 · Impartición y evidencias",
    texto:
      "Recogemos control de asistencia, materiales y evaluaciones. La documentación se entrega lista para una inspección.",
  },
  {
    titulo: "4 · Bonificación",
    texto:
      "Aplicamos la bonificación en las cuotas y cerramos con una memoria de resultados y satisfacción del equipo.",
  },
];

export const FAQ_ALIANZAS: FaqItem[] = [
  {
    pregunta: "¿Cuánto cuesta firmar un convenio de prácticas?",
    respuesta:
      "Nada. El convenio es gratuito para la empresa y para el centro. Nosotros aportamos la preselección y el seguimiento; tú aportas un tutor y un proyecto real.",
  },
  {
    pregunta: "¿La formación FUNDAE es bonificable?",
    respuesta:
      "Sí. Diseñamos formación aplicada en IA y datos que cumple los requisitos para bonificarse con el crédito de formación de tu empresa. Gestionamos la documentación contigo.",
  },
  {
    pregunta: "¿Cómo validáis el talento junior?",
    respuesta:
      "Cada persona completa una ruta, publica un proyecto y pasa una evaluación de competencias. No enviamos candidaturas sin proyecto verificable.",
  },
];
