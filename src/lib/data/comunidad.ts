import type { CategoriaForo, HiloForo, Testimonio, Metrica, FaqItem } from "@/lib/types";

export const CATEGORIAS: CategoriaForo[] = [
  {
    id: "presentaciones",
    nombre: "Presentaciones",
    descripcion:
      "Cuenta de dónde vienes, qué quieres aprender y qué necesitas. Aquí empieza todo.",
    icono: "hand",
  },
  {
    id: "dudas-codigo-ia",
    nombre: "Dudas de código e IA",
    descripcion:
      "Errores, dudas de Next.js, Python, SQL o modelos. Pega el error completo y lo que ya probaste.",
    icono: "code",
  },
  {
    id: "portfolio-cv",
    nombre: "Portfolio y CV",
    descripcion:
      "Comparte tu portfolio y recibe crítica honesta antes de enviarlo a una empresa.",
    icono: "briefcase",
  },
  {
    id: "proyectos-sierra",
    nombre: "Proyectos colaborativos Sierra Oeste",
    descripcion:
      "Ideas con impacto local: comercio, rutas, datos municipales, accesibilidad. Busca equipo.",
    icono: "mountain",
  },
];

export const HILOS_SEED: HiloForo[] = [
  {
    id: "bienvenida-comunidad",
    categoriaId: "presentaciones",
    titulo: "Bienvenida: cómo funcionan las presentaciones",
    autor: "Equipo Formación&cia",
    rol: "Administración",
    contenido:
      "Si es tu primera vez, preséntate en tres líneas: de dónde vienes, qué quieres aprender y en qué municipio estás. No hace falta experiencia: hay gente que empieza desde cero cada mes. Si buscas equipo para un proyecto, dilo aquí y te ayudamos a encontrarlo.",
    fecha: "2026-11-02",
    vistas: 412,
    fijado: true,
    respuestas: [
      {
        id: "r-bienvenida-1",
        autor: "Lucía G.",
        rol: "Miembro",
        contenido:
          "Vengo de Villanueva de la Cañada, estudiando DAW y con muchas ganas de tocar datos. Me apunto al taller de SQL de enero.",
        fecha: "2026-11-06",
      },
      {
        id: "r-bienvenida-2",
        autor: "Iván R.",
        rol: "Miembro",
        contenido:
          "Trabajo en una ferretería en Colmenarejo y quiero automatizar pedidos. Vengo sin base técnica, así que probablemente pregunte mucho.",
        fecha: "2026-11-11",
      },
    ],
  },
  {
    id: "error-hidratacion-next",
    categoriaId: "dudas-codigo-ia",
    titulo: "Error de hidratación en Next.js: texto distinto en servidor y cliente",
    autor: "Álvaro M.",
    rol: "Miembro",
    contenido:
      "Al renderizar una fecha con `toLocaleDateString()` me salta un error de hidratación. En el servidor sale en inglés y en el navegador en español. ¿Cuál es la forma correcta de formatear fechas sin romper el render?",
    fecha: "2026-11-18",
    vistas: 96,
    respuestas: [
      {
        id: "r-hidratacion-1",
        autor: "Marta Ruiz",
        rol: "Mentora · Desarrollo",
        contenido:
          "El problema es que el locale depende del entorno. Fija el locale y la zona horaria explícitamente: `new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid' })`. Si el formato depende del navegador, renderiza en cliente con `useEffect` o marca el componente como cliente. Nunca dejes que el locale se resuelva solo en dos entornos distintos.",
        fecha: "2026-11-18",
      },
      {
        id: "r-hidratacion-2",
        autor: "Álvaro M.",
        rol: "Miembro",
        contenido:
          "Era exactamente eso. Con `es-ES` fijo y `Europe/Madrid` ya coincide. Gracias.",
        fecha: "2026-11-19",
      },
    ],
  },
  {
    id: "portfolio-primer-proyecto",
    categoriaId: "portfolio-cv",
    titulo: "¿Merece la pena publicar un proyecto de clase en el portfolio?",
    autor: "Nerea P.",
    rol: "Miembro",
    contenido:
      "He terminado un CRUD de reservas para una clínica dental como práctica del ciclo. No es nada original, pero funciona y tiene tests. ¿Lo pongo en el portfolio o espero a algo mejor?",
    fecha: "2026-11-20",
    vistas: 74,
    respuestas: [
      {
        id: "r-portfolio-1",
        autor: "Elena Sanz",
        rol: "Mentora · Diseño",
        contenido:
          "Publícalo, pero cuenta el proceso, no solo el resultado. Un README con el problema, tus decisiones, una captura y qué mejorarías vale más que otro clon de Twitter. Lo que evalúa una empresa junior es cómo piensas, no cuántas estrellas tiene el repo.",
        fecha: "2026-11-21",
      },
    ],
  },
  {
    id: "equipo-datos-transporte",
    categoriaId: "proyectos-sierra",
    titulo: "Buscamos dos personas para un mapa de transporte rural",
    autor: "Diego L.",
    rol: "Miembro",
    contenido:
      "Quiero montar un mapa que muestre frecuencias reales de autobús entre Valdemorillo, El Escorial y Villanueva. Tengo los datos del Consorcio y un boceto en Figma. Faltan alguien de frontend y alguien que sepa limpiar los GTFS. Nos presentamos al hackathon de febrero.",
    fecha: "2026-11-25",
    vistas: 118,
    respuestas: [
      {
        id: "r-transporte-1",
        autor: "Sara V.",
        rol: "Miembro",
        contenido:
          "Me interesa la parte de datos. He trabajado con GTFS en un proyecto de la uni y puedo encargarme de las paradas y horarios.",
        fecha: "2026-11-26",
      },
      {
        id: "r-transporte-2",
        autor: "Pablo N.",
        rol: "Miembro",
        contenido:
          "Puedo hacer el frontend en Next.js. ¿Quedamos el sábado en la biblioteca de El Escorial?",
        fecha: "2026-11-27",
      },
    ],
  },
  {
    id: "practicas-coliseum-experiencia",
    categoriaId: "presentaciones",
    titulo: "Mi experiencia en las prácticas de Coliseum",
    autor: "Carmen D.",
    rol: "Miembro",
    contenido:
      "Terminé las prácticas de fullstack en Coliseum en septiembre y me renovaron. Lo que más me ayudó no fue el código: fue aprender a pedir revisión y a documentar. Si estáis dudando si aplicar, aplicad. El equipo responde dudas de verdad.",
    fecha: "2026-10-29",
    vistas: 231,
    respuestas: [
      {
        id: "r-coliseum-1",
        autor: "Equipo Formación&cia",
        rol: "Administración",
        contenido:
          "Gracias por contarlo, Carmen. La oferta sigue abierta para el próximo trimestre y tenemos dos plazas.",
        fecha: "2026-10-30",
      },
    ],
  },
  {
    id: "prompt-para-informes",
    categoriaId: "dudas-codigo-ia",
    titulo: "¿Cómo evitáis que el modelo invente cifras en informes?",
    autor: "Jorge T.",
    rol: "Miembro",
    contenido:
      "Estoy automatizando informes mensuales para una cooperativa. El resumen queda muy bien, pero a veces se inventa un porcentaje que no está en los datos. ¿Qué patrón usáis para obligarlo a citar?",
    fecha: "2026-11-27",
    vistas: 63,
    respuestas: [
      {
        id: "r-prompt-1",
        autor: "Marta Ruiz",
        rol: "Mentora · Desarrollo",
        contenido:
          "No le pidas que 'no invente': dale los datos ya calculados y prohíbe operaciones aritméticas. Calcula tú las cifras, pásalas en una tabla y exige que cada frase cite la fila de origen. Después valida con un script que todo número del texto exista en la tabla. Si no existe, descarta la respuesta.",
        fecha: "2026-11-27",
      },
    ],
  },
];

export const TESTIMONIOS: Testimonio[] = [
  {
    nombre: "Carmen Díez",
    edad: 24,
    municipio: "Valdemorillo",
    antes: "Grado en Historia, sin experiencia técnica",
    ahora: "Desarrolladora junior en Coliseum",
    cita:
      "Entré sin saber qué era una rama de Git. Nueve meses después tengo un contrato y reviso código de otras personas. Lo que cambió no fue un curso: fue tener gente que respondía mis preguntas los martes.",
    ruta: "Fullstack con agentes de IA",
  },
  {
    nombre: "Iván Romero",
    edad: 41,
    municipio: "Colmenarejo",
    antes: "Ferretería familiar",
    ahora: "Automatiza pedidos y facturación",
    cita:
      "Pensaba que la IA era para ingenieros. Aprendí a automatizar los pedidos de la ferretería sin cerrar un solo día. Ahora me sobra una tarde a la semana y la dedico a mi hija.",
    ruta: "IA aplicada a negocio",
  },
  {
    nombre: "Nerea Pardo",
    edad: 21,
    municipio: "El Escorial",
    antes: "Estudiante de DAM",
    ahora: "Prácticas en Sierra Data Labs",
    cita:
      "El taller de SQL me dio el proyecto que llevé a la entrevista. No fue el título: fue poder enseñar un dashboard hecho con datos de mi pueblo.",
    ruta: "Data Science y analítica",
  },
  {
    nombre: "Pablo Nieto",
    edad: 29,
    municipio: "Villanueva de la Cañada",
    antes: "Hostelería",
    ahora: "Frontend en Valdemorillo Digital",
    cita:
      "La comunidad me obligó a publicar lo que hacía, aunque diera vergüenza. La primera crítica fue dura y honesta. La segunda versión me consiguió el trabajo.",
    ruta: "Desarrollo fullstack con agentes de IA",
  },
];

export const METRICAS: Metrica[] = [
  {
    valor: "1.240",
    etiqueta: "personas en la comunidad",
    detalle: "Vecinas de seis municipios de la Sierra Oeste y del resto de Madrid.",
  },
  {
    valor: "24",
    etiqueta: "empresas y centros aliados",
    detalle: "Pymes locales, academias y centros de FP con convenio activo.",
  },
  {
    valor: "186",
    etiqueta: "prácticas y contratos junior",
    detalle: "Ofertas publicadas desde la fundación del proyecto.",
  },
  {
    valor: "72%",
    etiqueta: "encuentran trabajo en 6 meses",
    detalle: "Sobre personas que completaron una ruta y se presentaron a ofertas.",
  },
];

export const FAQ_PORTADA: FaqItem[] = [
  {
    pregunta: "¿Formación&cia es gratis?",
    respuesta:
      "Sí. Unirse a la comunidad, consultar ofertas, asistir a eventos y seguir las rutas formativas es gratuito. Los convenios con empresas y la formación corporativa bonificable son las vías que sostienen el proyecto.",
  },
  {
    pregunta: "¿Necesito experiencia previa para empezar?",
    respuesta:
      "No. Hay rutas desde cero y eventos de nivel principiante cada mes. Lo único que pedimos es constancia: una hora al día rinde más que un curso intensivo de fin de semana.",
  },
  {
    pregunta: "¿Tengo que vivir en Valdemorillo?",
    respuesta:
      "No. La comunidad nace en Valdemorillo y la Sierra Oeste, pero los eventos online y las rutas están abiertos a cualquier persona. Las ofertas presenciales se concentran en seis municipios de la zona.",
  },
  {
    pregunta: "¿Las prácticas son remuneradas?",
    respuesta:
      "Cada oferta indica su compensación. Las prácticas curriculares suelen tener bolsa de ayuda y las extracurriculares o contratos de formación, compensación mensual. Nunca publicamos una oferta sin condiciones claras.",
  },
  {
    pregunta: "¿Cómo se sostiene el proyecto?",
    respuesta:
      "Con convenios de prácticas con centros y empresas, formación corporativa bonificable por FUNDAE y el trabajo del ecosistema Web&cia · Design&cia. La comunidad no paga y no vendemos datos personales.",
  },
];

export const FAQ_EMPRESAS: FaqItem[] = [
  {
    pregunta: "¿Cuánto cuesta firmar un convenio de prácticas?",
    respuesta:
      "Nada. El convenio es gratuito para la empresa y para el centro. Nosotros aportamos el proceso de selección, la validación del talento y el seguimiento; tú aportas un tutor y un proyecto real.",
  },
  {
    pregunta: "¿La formación FUNDAE es bonificable?",
    respuesta:
      "Sí. Diseñamos formación aplicada en IA y datos que cumple los requisitos para bonificarse a través del crédito de formación de tu empresa. Te acompañamos en la gestión documental y en el registro de la acción formativa.",
  },
  {
    pregunta: "¿Qué perfil de talento vais a enviarnos?",
    respuesta:
      "Personas junior con una ruta completada, un proyecto publicado y una evaluación de competencias. No enviamos CVs en masa: preseleccionamos tres perfiles por vacante y tú decides.",
  },
  {
    pregunta: "¿Podemos proponer un reto para el hackathon?",
    respuesta:
      "Sí. Los retos los proponen ayuntamientos y pymes de la Sierra Oeste. Escríbenos con el problema, los datos disponibles y qué esperarías de un equipo en 48 horas.",
  },
];
