export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://formacionycia.com"
).replace(/\/$/, "");

export const SITE = {
  name: "Formación&cia",
  shortName: "Formación&cia",
  legalName: "Formación&cia · Comunidad Tech Sierra Oeste",
  domain: "formacionycia.com",
  url: SITE_URL,
  tagline:
    "Tu carrera tech y tu salto en IA empiezan aquí",
  description:
    "Comunidad tecnológica gratuita, cantera de talento junior, hub de eventos locales y plataforma de formación aplicada en IA en Valdemorillo y toda la Sierra Oeste de Madrid.",
  longDescription:
    "Formación&cia conecta a estudiantes, personas en reconversión profesional y pymes de la Sierra Oeste de Madrid con prácticas reales, eventos gratuitos, itinerarios de IA aplicada y una comunidad que responde. Tercer pilar del ecosistema Web&cia · Design&cia · Formación&cia, con la ingeniería de producto de Web&cia y el diseño UX/UI de Design&cia como respaldo técnico en Valdemorillo.",
  email: "hola@formacionycia.com",
  locality: "Valdemorillo",
  region: "Comunidad de Madrid",
  regionCode: "ES-MD",
  country: "España",
  countryCode: "ES",
  postalCode: "28210",
  latitude: 40.5006,
  longitude: -4.0669,
  foundingYear: 2026,
  areaServed: [
    "Valdemorillo",
    "Villanueva de la Cañada",
    "El Escorial",
    "Colmenarejo",
    "Majadahonda",
    "Sierra Oeste de Madrid",
  ],
  social: {
    github: "https://github.com/papinacho72/formacionycia",
  },
} as const;

export const NAV = [
  { href: "/ofertas", label: "Prácticas y empleo" },
  { href: "/eventos", label: "Eventos" },
  { href: "/rutas-ia", label: "Rutas IA" },
  { href: "/comunidad", label: "Comunidad" },
  { href: "/empresas-alianzas", label: "Empresas y centros" },
] as const;

export const ECOSYSTEM = [
  {
    name: "Web&cia",
    href: "https://webcia.com",
    description: "Producto digital, webs y aplicaciones a medida.",
    current: false,
  },
  {
    name: "Design&cia",
    href: "https://designcia.com",
    description: "Marca, interfaz y experiencia de usuario.",
    current: false,
  },
  {
    name: "Formación&cia",
    href: "/",
    description: "Talento junior, comunidad y formación aplicada en IA.",
    current: true,
  },
] as const;

export const MUNICIPIOS = [
  "Valdemorillo",
  "Villanueva de la Cañada",
  "El Escorial",
  "Colmenarejo",
  "Majadahonda",
  "Madrid / Remoto",
] as const;

export const MODALIDADES = ["Presencial", "Híbrido", "Remoto"] as const;

export const TIPOS_OFERTA = [
  "Prácticas curriculares",
  "Prácticas extracurriculares",
  "Contrato formación",
  "Junior",
] as const;

export const AREAS = [
  "Desarrollo Web & IA",
  "Data Science",
  "Ciberseguridad",
  "Diseño Digital",
] as const;

export const STATS = {
  vecinosSierraOeste: "38.000+",
  municipiosCubiertos: 6,
  empresasAliadas: 24,
  rutasFormativas: 4,
} as const;

export const CONTACT = {
  email: SITE.email,
  subjectPrefix: "Consulta Formación&cia",
  responseTime: "Respondemos en menos de 48 h laborables.",
} as const;
