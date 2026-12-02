import type { Metadata } from "next";

import { LegalPage } from "@/components/LegalPage";
import { buildPageSocial } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Aviso legal",
  description:
    "Aviso legal de Formación&cia: titularidad, condiciones de uso, propiedad intelectual y responsabilidad del sitio formacionycia.com.",
  alternates: { canonical: "/legal/aviso-legal" },
  robots: { index: true, follow: true },
  ...buildPageSocial("/legal/aviso-legal", "Aviso legal · Formación&cia", "Aviso legal de Formación&cia: titularidad, condiciones de uso, propiedad intelectual y responsabilidad."),
};

export default function AvisoLegalPage() {
  return (
    <LegalPage
      title="Aviso legal"
      breadcrumb="Aviso legal"
      updated="2 de diciembre de 2026"
      intro="Este aviso regula el uso del sitio formacionycia.com, titularidad de Formación&cia. Al navegar aceptas las condiciones que se describen a continuación."
    >
      <h2>1. Titular del sitio</h2>
      <p>
        <strong>Formación&cia</strong> es el nombre comercial de un proyecto de comunidad
        tecnológica y formación con sede en Valdemorillo (Comunidad de Madrid, España). Para
        cualquier comunicación oficial puedes utilizar la dirección de correo indicada al final de
        esta página.
      </p>
      <p>
        El proyecto forma parte del ecosistema <strong>Web&cia · Design&cia · Formación&cia</strong>.
        Las marcas y nombres de terceros mencionados (Coliseum, empresas colaboradoras y centros
        formativos) pertenecen a sus respectivos titulares y se citan con finalidad informativa.
      </p>

      <h2>2. Objeto</h2>
      <p>
        Formación&cia facilita el acceso gratuito a una bolsa de prácticas y empleo junior, una
        agenda de eventos, rutas formativas de IA aplicada, un foro comunitario y un canal de
        colaboración para empresas y centros educativos de la Sierra Oeste de Madrid.
      </p>
      <p>
        La información publicada tiene carácter orientativo. Las condiciones definitivas de cada
        oferta, evento o convenio se acuerdan con la empresa o centro correspondiente.
      </p>

      <h2>3. Condiciones de uso</h2>
      <ul>
        <li>No está permitido usar el sitio para actividades ilícitas o contrarias a la buena fe.</li>
        <li>
          No se permite extraer datos de forma masiva, automatizada o con fines comerciales sin
          autorización expresa.
        </li>
        <li>
          El foro exige respeto, contexto en las preguntas y prohibición de suplantar identidades.
        </li>
        <li>
          Las candidaturas deben ser reales y enviadas por la persona interesada o con su
          consentimiento.
        </li>
      </ul>

      <h2>4. Propiedad intelectual</h2>
      <p>
        Los textos, guías, itinerarios formativos, diseño, código y elementos gráficos de este
        sitio son propiedad de Formación&cia o se utilizan con licencia. Puedes citarlos indicando
        la fuente y enlazando la página original. No se permite su reproducción íntegra con fines
        comerciales sin autorización escrita.
      </p>
      <p>
        Las guías de las rutas formativas se ofrecen para uso personal y educativo. Puedes
        compartirlas citando <strong>Formación&cia (formacionycia.com)</strong>.
      </p>

      <h2>5. Responsabilidad</h2>
      <p>
        Formación&cia trabaja para que la información sea exacta y esté actualizada, pero no
        garantiza la ausencia de errores ni la disponibilidad continua del servicio. No se
        responsabiliza de las decisiones tomadas a partir de la información publicada ni del
        contenido de sitios de terceros enlazados.
      </p>
      <p>
        Las ofertas de empleo son responsabilidad de las empresas que las publican. Formación&cia
        revisa que indiquen condiciones claras, pero no interviene en los procesos de selección.
      </p>

      <h2>6. Enlaces externos</h2>
      <p>
        El sitio incluye enlaces a Web&cia, Design&cia, herramientas de terceros y perfiles
        sociales. No controlamos sus contenidos ni sus políticas de privacidad; te recomendamos
        revisarlas antes de facilitar datos.
      </p>

      <h2>7. Modificaciones</h2>
      <p>
        Podemos actualizar este aviso para reflejar cambios legales o funcionales. La fecha de
        última actualización aparece al inicio del documento.
      </p>

      <h2>8. Legislación aplicable</h2>
      <p>
        Este aviso se rige por la legislación española. Cualquier controversia se someterá a los
        juzgados y tribunales competentes conforme a la normativa de consumo y protección de datos
        aplicable.
      </p>
    </LegalPage>
  );
}
