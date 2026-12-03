import type { Metadata } from "next";

import { ContactoEmpresaForm } from "@/components/alianzas/ContactoEmpresaForm";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { AltaAsociadoForm } from "@/components/portal-asociado/AltaAsociadoForm";
import { Breadcrumbs, FaqSection, PageHero, SectionHeading } from "@/components/sections";
import {
  BENEFICIOS_EMPRESA,
  CONVENIOS,
  FAQ_ALIANZAS,
  FUNDAE_PASOS,
} from "@/lib/data/alianzas";
import { getAlianzas } from "@/lib/data/queries";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildJsonLdGraph, buildPageSocial } from "@/lib/seo";
import { badgeAccent, card } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Empresas, centros formativos y FUNDAE",
  description:
    "Alianzas abiertas con centros de FP, academias y pymes de la Sierra Oeste: prácticas con tutoría real, talento junior validado y formación corporativa en IA bonificable por FUNDAE. Respaldadas por la ingeniería de Web&cia y el diseño de Design&cia.",
  alternates: { canonical: "/empresas-alianzas" },
  ...buildPageSocial(
    "/empresas-alianzas",
    "Empresas, centros y FUNDAE · Formación&cia",
    "Firma un convenio de prácticas, solicita talento junior validado o contrata formación bonificable en IA.",
  ),
};

export const revalidate = 0;

export default async function EmpresasPage() {
  const aliados = await getAlianzas();

  return (
    <>
      <JsonLd
        data={buildJsonLdGraph([
          buildBreadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Empresas y centros", path: "/empresas-alianzas" },
          ]),
          buildFaqJsonLd(FAQ_ALIANZAS),
        ])}
      />

      <Breadcrumbs items={[{ name: "Empresas y centros" }]} />

      <PageHero
        eyebrow="Pilar 5 · Alianzas"
        title="Talento local, convenios claros y formación que se bonifica"
        description="Alianzas abiertas con centros de FP, academias y pymes de la Sierra Oeste que necesitan incorporar talento junior o formar a su equipo en IA sin parar la producción, con la ingeniería de Web&cia y el diseño de Design&cia como respaldo técnico."
      >
        <div className="flex flex-wrap gap-3">
          <a
            href="#alta-asociado"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-400 px-5 py-2.5 text-sm font-semibold text-ink-950 hover:bg-accent-300"
          >
            Alta como entidad asociada
            <Icon name="arrow" className="size-4" />
          </a>
          <a
            href="#contacto"
            className="inline-flex min-h-11 items-center rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            Hablar con el equipo
          </a>
          <a
            href="#fundae"
            className="inline-flex min-h-11 items-center rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            Ver formación FUNDAE
          </a>
        </div>
      </PageHero>

      <section className="shell py-14 sm:py-16" aria-labelledby="a-quien-ayudamos">
        <h2 id="a-quien-ayudamos" className="sr-only">
          A quién ayudamos
        </h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <article className={`${card} p-7`}>
            <span className="grid size-11 place-items-center rounded-xl bg-accent-50 text-accent-700 ring-1 ring-accent-200">
              <Icon name="book" className="size-5" />
            </span>
            <h3 className="mt-4 font-display text-2xl font-semibold text-ink-900">
              Centros educativos y academias
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              Tenéis alumnado con ganas y necesitáis plazas de prácticas de calidad, con tutoría
              real y seguimiento. Nosotros ponemos la red de empresas y el filtro técnico.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-ink-700">
              {[
                "Convenio marco y anexos por estudiante",
                "Tutor de empresa y plan con entregables",
                "Evaluación conjunta al cierre",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs font-medium text-ink-600">
              Buscamos centros de FP y academias de la Sierra Oeste para abrir convenios de
              prácticas desde cero, con el respaldo técnico de Web&cia y Design&cia.
            </p>
          </article>

          <article className={`${card} p-7`}>
            <span className="grid size-11 place-items-center rounded-xl bg-cobalt-100 text-cobalt-600 ring-1 ring-cobalt-200">
              <Icon name="building" className="size-5" />
            </span>
            <h3 className="mt-4 font-display text-2xl font-semibold text-ink-900">
              Pymes y empresas de la sierra
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              Necesitáis una persona junior que sepa hacer, no cincuenta currículums. Os enviamos
              tres perfiles preseleccionados con proyecto revisado y una entrevista coordinada.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-ink-700">
              {[
                "Sin comisión para pymes de menos de 50 personas",
                "Preselección técnica en 10 días laborables",
                "Acompañamiento en los primeros 90 días",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs font-medium text-ink-600">
              Publicamos tu vacante junior gratis si las condiciones son claras.
            </p>
          </article>
        </div>
      </section>

      <section className="border-y border-surface-200 bg-white" aria-labelledby="beneficios">
        <div className="shell py-14 sm:py-20">
          <SectionHeading
            eyebrow="Qué gana tu organización"
            title="Cuatro razones concretas, sin promesas vacías"
            description="No vendemos «transformación digital». Resolvemos un problema de talento y otro de formación con procesos medibles."
          />
          <h2 id="beneficios" className="sr-only">
            Beneficios para empresas
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFICIOS_EMPRESA.map((beneficio, index) => (
              <li key={beneficio.titulo} className="rounded-2xl border border-surface-200 bg-surface-50 p-5">
                <span className="font-display text-sm font-semibold text-accent-700">
                  0{index + 1}
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-ink-900">
                  {beneficio.titulo}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">
                  {beneficio.descripcion}
                </p>
                <p className="mt-3 text-xs font-semibold text-accent-800">{beneficio.detalle}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="shell py-14 sm:py-20" aria-labelledby="convenios">
        <SectionHeading
          eyebrow="Modalidades de colaboración"
          title="Elige cómo quieres empezar"
          description="Cada modalidad tiene pasos concretos y un compromiso explícito. Nada de acuerdos difusos."
        />
        <h2 id="convenios" className="sr-only">
          Modalidades de convenio
        </h2>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {CONVENIOS.map((convenio) => (
            <article key={convenio.id} className={`${card} flex flex-col p-6`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={badgeAccent}>{convenio.para}</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-ink-900">
                {convenio.nombre}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{convenio.descripcion}</p>
              <ol className="mt-4 space-y-2 text-sm text-ink-700">
                {convenio.pasos.map((paso, index) => (
                  <li key={paso} className="flex gap-2">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink-900 text-[0.6rem] font-semibold text-accent-200">
                      {index + 1}
                    </span>
                    <span>{paso}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 border-t border-surface-100 pt-3 text-xs text-ink-600">
                <span className="font-semibold text-ink-800">Compromiso: </span>
                {convenio.compromiso}
              </p>
              <a
                href="#contacto"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-700 hover:text-accent-800"
              >
                Solicitar esta modalidad
                <Icon name="arrow" className="size-4" />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section id="fundae" className="scroll-mt-24 border-y border-surface-200 bg-ink-950 text-white">
        <div className="shell py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-300">
                Formación bonificable
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold">
                FUNDAE sin papeleo por tu parte
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Diseñamos formación aplicada en IA, datos y ciberseguridad para tu equipo y nos
                ocupamos del registro, las evidencias y la bonificación. Tú pones a las personas y
                el contexto; nosotros, el resto.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-slate-300">
                {[
                  "Grupos de 8 a 20 personas",
                  "Presencial en la sierra u online en directo",
                  "Materiales y evaluación incluidos",
                  "Memoria de resultados al cierre",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ol className="grid gap-3 sm:grid-cols-2">
              {FUNDAE_PASOS.map((paso) => (
                <li
                  key={paso.titulo}
                  className="rounded-2xl border border-white/15 bg-white/[0.06] p-5"
                >
                  <h3 className="font-display text-base font-semibold text-accent-200">
                    {paso.titulo}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{paso.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="shell py-14 sm:py-20" aria-labelledby="aliados">
        <SectionHeading
          eyebrow="Red local"
          title="Centros y empresas que ya están dentro"
          description="Una red pequeña y activa vale más que un directorio con mil logos. Estos son algunos de los aliados con convenio o colaboración activa."
        />
        <h2 id="aliados" className="sr-only">
          Aliados de Formación&cia
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {aliados.map((aliado) => (
            <li key={aliado.nombre} className={`${card} flex h-full flex-col p-5`}>
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-accent-700">
                {aliado.tipo}
              </span>
              <h3 className="mt-1.5 font-display text-base font-semibold text-ink-900">
                {aliado.nombre}
              </h3>
              <p className="mt-1 text-xs text-ink-500">{aliado.municipio}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">{aliado.aporta}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="alta-asociado" className="scroll-mt-24 border-y border-surface-200 bg-surface-50">
        <div className="shell grid gap-10 py-14 sm:py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-700">
              Alta como Entidad Asociada
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900">
              Vuestro propio circuito, separado del alumnado
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-700">
              Pymes, estudios, centros de FP y academias de la Sierra Oeste podéis solicitar el
              alta en un formulario. La solicitud llega automáticamente a Webycia OS, que valida
              el convenio y os da de alta en Empresas &amp; Convenios FUNDAE.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ink-700">
              {[
                "Portal propio con ficha de entidad, sede y aulas.",
                "Vacantes que pasan a revisión y se publican en /ofertas.",
                "Candidatos postulados, con sus datos de contacto.",
                "Alumnos en prácticas y formaciones FUNDAE bajo seguimiento.",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-ink-700">
              ¿Ya tenéis cuenta?{" "}
              <a
                href="/entrar?rol=empresa"
                className="font-semibold text-accent-700 underline underline-offset-2"
              >
                Entrar al portal asociado
              </a>
              .
            </p>
          </div>

          <div className={`${card} p-6 sm:p-8`}>
            <h3 className="font-display text-xl font-semibold text-ink-900">
              Solicitud de alta
            </h3>
            <p className="mt-1 text-sm text-ink-700">
              Los campos con <span aria-hidden="true">*</span> son obligatorios. El convenio
              empieza en estado «En validación».
            </p>
            <div className="mt-5">
              <AltaAsociadoForm />
            </div>
          </div>
        </div>
      </section>

      <section id="contacto" className="scroll-mt-24 border-y border-surface-200 bg-white">
        <div className="shell grid gap-10 py-14 sm:py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-700">
              Hablemos
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900">
              Una llamada de 30 minutos y sales con un plan
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-700">
              Cuéntanos qué necesitas y te propondremos la modalidad que encaje. Si no encaja,
              te lo diremos igual. Sin coste y sin compromiso.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ink-700">
              <li className="flex gap-2">
                <Icon name="users" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                <span>Hablas con una persona del equipo, no con un bot.</span>
              </li>
              <li className="flex gap-2">
                <Icon name="shield" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                <span>Tus datos solo se usan para responder a esta solicitud.</span>
              </li>
              <li className="flex gap-2">
                <Icon name="clock" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                <span>Respuesta en menos de 48 horas laborables.</span>
              </li>
            </ul>
          </div>

          <div className={`${card} p-6 sm:p-8`}>
            <h3 className="font-display text-xl font-semibold text-ink-900">
              Solicitud de colaboración
            </h3>
            <p className="mt-1 text-sm text-ink-700">
              Rellena cuatro campos y te escribimos.
            </p>
            <div className="mt-5">
              <ContactoEmpresaForm />
            </div>
          </div>
        </div>
      </section>

      <FaqSection
        items={FAQ_ALIANZAS}
        title="Dudas antes de firmar"
        description="Lo que suelen preguntar centros y empresas en la primera llamada."
      />
    </>
  );
}
