import type { RutaFormativa } from "@/lib/types";

/**
 * Four applied-AI itineraries with university-level pedagogical structure:
 * measurable outcomes, modules with deliverables, a final project and a guide
 * you can follow from zero without buying a course.
 */
export const RUTAS: RutaFormativa[] = [
  {
    slug: "ia-aplicada-negocio",
    titulo: "IA aplicada a negocio y productividad",
    area: "Desarrollo Web & IA",
    resumen:
      "Aprende a detectar procesos repetitivos, medir su coste y sustituirlos por flujos asistidos por IA con control humano.",
    descripcion:
      "La ruta más útil si trabajas en una pyme, en una cooperativa o en administración local y quieres dejar de usar la IA como juguete. Empezamos por el proceso, no por la herramienta: mapeas tareas, calculas horas, eliges el modelo y documentas el ahorro. Terminas con dos automatizaciones funcionando en tu organización y un informe que puedes llevar a dirección.",
    nivel: "Desde cero",
    duracion: "8 semanas · 40 h",
    horas: 40,
    herramientaClave: ["ChatGPT", "Gemini", "Notion AI", "Make", "Google Sheets"],
    resultados: [
      "Mapear un proceso y estimar horas y coste antes de automatizar",
      "Diseñar prompts con criterios de calidad y verificación",
      "Construir dos automatizaciones con revisión humana obligatoria",
      "Redactar una política interna de uso de IA para tu pyme",
    ],
    modulos: [
      {
        titulo: "1 · Detectar la oportunidad",
        descripcion:
          "Elegimos un proceso real de tu trabajo y lo descomponemos en tareas. Aprendes a distinguir lo que la IA hace bien (resumir, clasificar, redactar borradores) de lo que no debe tocar (decidir, firmar, evaluar personas).",
        entregable: "Mapa del proceso con horas y coste estimado",
        duracion: "1 semana",
      },
      {
        titulo: "2 · Prompting con criterio",
        descripcion:
          "Construimos prompts con rol, contexto, restricciones y formato de salida. Introducimos ejemplos y rúbricas para que la respuesta sea verificable, y comparamos modelos con la misma tarea.",
        entregable: "Biblioteca de cinco prompts con rúbrica de evaluación",
        duracion: "1 semana",
      },
      {
        titulo: "3 · Datos y privacidad",
        descripcion:
          "Qué información puedes enviar a un modelo y cuál no. Trabajamos minimización, anonimización y el registro de actividades que exige el RGPD en un uso real de empresa.",
        entregable: "Checklist de datos permitidos y prohibidos",
        duracion: "1 semana",
      },
      {
        titulo: "4 · Automatizar sin romper nada",
        descripcion:
          "Conectamos formularios, hojas de cálculo y correo con Make. Diseñamos el flujo con un punto de revisión humana y un plan B para cuando el modelo falla o devuelve algo raro.",
        entregable: "Primera automatización en producción controlada",
        duracion: "2 semanas",
      },
      {
        titulo: "5 · Medir el ahorro",
        descripcion:
          "Definimos métricas honestas: tiempo por tarea, tasa de corrección, coste por ejecución y satisfacción del equipo. Aprendes a presentar resultados sin inflar cifras.",
        entregable: "Cuadro de mando de la automatización",
        duracion: "1 semana",
      },
      {
        titulo: "6 · Política de uso y formación",
        descripcion:
          "Redactamos una guía breve para el equipo: qué se puede hacer, qué se revisa, dónde se guarda y a quién se pregunta. La formación interna es la parte que casi nadie hace y la que sostiene el cambio.",
        entregable: "Política de uso de IA de dos páginas",
        duracion: "2 semanas",
      },
    ],
    proyectoFinal:
      "Automatización real de un proceso de tu organización con informe de ahorro, política de uso y sesión de formación al equipo.",
    requisitos: "Ninguno técnico. Manejo básico de hojas de cálculo y correo.",
    accent: "cobalt",
  },
  {
    slug: "fullstack-agentes-ia",
    titulo: "Desarrollo fullstack con agentes de IA",
    area: "Desarrollo Web & IA",
    resumen:
      "Construye aplicaciones web completas donde un agente consulta datos, usa herramientas y responde con trazabilidad.",
    descripcion:
      "Itinerario para quien ya sabe algo de JavaScript y quiere pasar de la demo de chatbot a un producto que se pueda enseñar a una empresa. Cubrimos Next.js, TypeScript, APIs, bases de datos y el ciclo completo de un agente: herramientas, memoria, evaluación, costes y seguridad. Cada módulo termina en código desplegado.",
    nivel: "Intermedio",
    duracion: "12 semanas · 90 h",
    horas: 90,
    herramientaClave: ["Next.js", "TypeScript", "Supabase", "Vercel AI SDK", "Vitest"],
    resultados: [
      "Construir una aplicación Next.js con autenticación y base de datos",
      "Implementar un agente con herramientas y memoria acotada",
      "Escribir tests de comportamiento y evaluación de respuestas",
      "Desplegar con control de costes y registro de errores",
    ],
    modulos: [
      {
        titulo: "1 · Base fullstack",
        descripcion:
          "App Router, componentes de servidor y cliente, rutas API y validación de entrada. Montamos el esqueleto del proyecto con TypeScript estricto y tests desde el primer día.",
        entregable: "Aplicación Next.js con tres rutas y validación",
        duracion: "2 semanas",
      },
      {
        titulo: "2 · Datos persistentes",
        descripcion:
          "Modelo relacional en PostgreSQL con Supabase, políticas de acceso y migraciones. Sembramos datos reales de la Sierra Oeste para trabajar con volumen creíble.",
        entregable: "Esquema SQL, seed y consultas tipadas",
        duracion: "2 semanas",
      },
      {
        titulo: "3 · Anatomía de un agente",
        descripcion:
          "Herramientas, selección de herramienta, memoria de conversación y límites. Implementamos un agente que consulta ofertas y eventos y cita la fuente de cada respuesta.",
        entregable: "Agente con dos herramientas y citas",
        duracion: "2 semanas",
      },
      {
        titulo: "4 · Evaluación y calidad",
        descripcion:
          "Un agente sin evaluación es una caja negra. Construimos un conjunto de casos, medimos aciertos, detectamos alucinaciones y añadimos fallback cuando la confianza baja.",
        entregable: "Suite de evaluación con 20 casos",
        duracion: "2 semanas",
      },
      {
        titulo: "5 · Costes, caché y seguridad",
        descripcion:
          "Tokens, streaming, caché de respuestas, rate limiting y protección frente a inyección de prompts. Presupuesto mensual por usuario y alertas cuando se dispara.",
        entregable: "Panel de coste y límites por usuario",
        duracion: "2 semanas",
      },
      {
        titulo: "6 · Despliegue y observabilidad",
        descripcion:
          "CI, entornos, variables seguras, logs estructurados y trazas. Publicamos con un dominio propio y un runbook de incidentes.",
        entregable: "Aplicación desplegada con runbook",
        duracion: "2 semanas",
      },
    ],
    proyectoFinal:
      "Aplicación fullstack con agente desplegada, suite de evaluación y documento de arquitectura de dos páginas.",
    requisitos:
      "JavaScript intermedio, HTML/CSS y haber terminado algún proyecto propio. Git básico.",
    accent: "accent",
  },
  {
    slug: "data-science-analitica",
    titulo: "Data Science y analítica con IA",
    area: "Data Science",
    resumen:
      "Convierte datos abiertos y de negocio en decisiones: limpieza, análisis, modelos sencillos y comunicación honesta.",
    descripcion:
      "Ruta con base estadística sólida y práctica inmediata sobre datos de la Sierra Oeste: población, transporte, comercio, residuos y sensores. Aprendes Python y SQL, pero sobre todo aprendes a formular preguntas que se pueden responder y a comunicar incertidumbre sin vender humo.",
    nivel: "Desde cero",
    duracion: "10 semanas · 70 h",
    horas: 70,
    herramientaClave: ["Python", "pandas", "SQL", "scikit-learn", "Metabase"],
    resultados: [
      "Limpiar y documentar un conjunto de datos real",
      "Responder preguntas de negocio con SQL y Python",
      "Entrenar y evaluar un modelo de regresión o clasificación",
      "Presentar hallazgos con límites y recomendaciones accionables",
    ],
    modulos: [
      {
        titulo: "1 · Preguntas antes que modelos",
        descripcion:
          "Del encargo difuso a una pregunta medible. Definimos unidad de análisis, variables y criterio de éxito, y descartamos lo que los datos no pueden responder.",
        entregable: "Documento de una página con pregunta y plan",
        duracion: "1 semana",
      },
      {
        titulo: "2 · SQL y datos abiertos",
        descripcion:
          "Consultas, joins y agregaciones sobre datos abiertos de la Comunidad de Madrid. Cargamos un municipio entero y comprobamos la calidad de cada fuente.",
        entregable: "Cinco consultas con resultados interpretados",
        duracion: "2 semanas",
      },
      {
        titulo: "3 · Python y pandas",
        descripcion:
          "Series temporales, valores perdidos, duplicados y tipos. Construimos un notebook reproducible que otra persona puede ejecutar de principio a fin.",
        entregable: "Notebook de limpieza reproducible",
        duracion: "2 semanas",
      },
      {
        titulo: "4 · Estadística que importa",
        descripcion:
          "Distribuciones, correlación, intervalos y significancia práctica. Evitamos el error clásico de confundir correlación con causa en un titular.",
        entregable: "Informe de tres hallazgos con incertidumbre",
        duracion: "2 semanas",
      },
      {
        titulo: "5 · Primer modelo",
        descripcion:
          "Regresión y clasificación con scikit-learn, partición train/test y métricas adecuadas al problema. Comparamos con una línea base simple antes de celebrar.",
        entregable: "Modelo evaluado frente a línea base",
        duracion: "2 semanas",
      },
      {
        titulo: "6 · Comunicar y decidir",
        descripcion:
          "Un dashboard útil no es el que tiene más gráficos. Diseñamos para una decisión concreta y escribimos recomendaciones con coste y riesgo.",
        entregable: "Dashboard y nota de recomendación",
        duracion: "1 semana",
      },
    ],
    proyectoFinal:
      "Análisis completo de un problema local con datos abiertos, modelo evaluado y presentación de diez minutos.",
    requisitos:
      "Ninguno de programación. Se agradece comodidad con porcentajes y gráficos.",
    accent: "slate",
  },
  {
    slug: "ciberseguridad-rgpd-ia",
    titulo: "Ciberseguridad y cumplimiento RGPD con IA",
    area: "Ciberseguridad",
    resumen:
      "Protege productos que usan IA: datos personales, accesos, proveedores, prompts y respuesta a incidentes.",
    descripcion:
      "Ruta para perfiles técnicos y para responsables de negocio que tienen que responder preguntas incómodas: ¿dónde van los datos que enviamos al modelo? ¿Quién puede verlos? ¿Qué pasa si el proveedor entrena con ellos? Trabajamos con casos de pymes reales, plantillas y una auditoría completa de un producto con IA.",
    nivel: "Intermedio",
    duracion: "10 semanas · 60 h",
    horas: 60,
    herramientaClave: ["Microsoft 365", "Azure", "Kali Linux", "Notion", "Plantillas AEPD"],
    resultados: [
      "Realizar un análisis de riesgos de un producto con IA",
      "Redactar registro de actividades y cláusulas con proveedores conforme al RGPD",
      "Configurar controles básicos de acceso y copias de seguridad",
      "Preparar un plan de respuesta a incidentes y brechas",
    ],
    modulos: [
      {
        titulo: "1 · Marco legal aplicable",
        descripcion:
          "RGPD, LOPDGDD y el Reglamento de IA explicados por obligaciones concretas. Quién es responsable, quién encargado y qué cambia cuando usas una API de terceros.",
        entregable: "Mapa de obligaciones por rol",
        duracion: "2 semanas",
      },
      {
        titulo: "2 · Datos personales en productos con IA",
        descripcion:
          "Minimización, base jurídica, plazos de conservación y derechos. Auditamos qué envía nuestro producto al modelo y qué se guarda en logs.",
        entregable: "Registro de actividades de tratamiento",
        duracion: "2 semanas",
      },
      {
        titulo: "3 · Seguridad de accesos y proveedores",
        descripcion:
          "MFA, mínimo privilegio, gestión de secretos y evaluación de proveedores cloud. Plantilla de cláusulas y preguntas obligatorias antes de firmar.",
        entregable: "Checklist de proveedor y matriz de accesos",
        duracion: "2 semanas",
      },
      {
        titulo: "4 · Amenazas específicas de IA",
        descripcion:
          "Inyección de prompts, fuga de datos por herramientas, envenenamiento de contexto y suplantación. Probamos un producto propio con casos controlados.",
        entregable: "Informe de tres vulnerabilidades y su mitigación",
        duracion: "2 semanas",
      },
      {
        titulo: "5 · Incidentes y brechas",
        descripcion:
          "Detección, contención, notificación en 72 horas y comunicación a personas afectadas. Simulacro con roles y plantillas listas para usar.",
        entregable: "Plan de respuesta y acta de simulacro",
        duracion: "1 semana",
      },
      {
        titulo: "6 · Evaluación de impacto",
        descripcion:
          "Cuándo hace falta una EIPD, cómo se redacta y qué preguntas debe responder. Cerramos con la auditoría completa de un producto con IA.",
        entregable: "EIPD de un caso real en plantilla oficial",
        duracion: "1 semana",
      },
    ],
    proyectoFinal:
      "Auditoría de un producto con IA: registro de tratamiento, análisis de riesgos, EIPD y plan de incidentes.",
    requisitos:
      "Nociones de desarrollo o administración de sistemas. No se exige experiencia legal.",
    accent: "ink",
  },
];

export const RUTA_SLUGS = RUTAS.map((ruta) => ruta.slug);

export function getRuta(slug: string): RutaFormativa | undefined {
  return RUTAS.find((ruta) => ruta.slug === slug);
}
