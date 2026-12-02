import type { Metadata } from "next";

import { LegalPage } from "@/components/LegalPage";
import { buildPageSocial } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Política de privacidad de Formación&cia conforme al RGPD y la LOPDGDD: responsable, finalidades, base jurídica, conservación y derechos de las personas.",
  alternates: { canonical: "/legal/privacidad" },
  robots: { index: true, follow: true },
  ...buildPageSocial("/legal/privacidad", "Política de privacidad · Formación&cia", "Política de privacidad de Formación&cia conforme al RGPD y la LOPDGDD."),
};

export default function PrivacidadPage() {
  return (
    <LegalPage
      title="Política de privacidad"
      breadcrumb="Privacidad"
      updated="2 de diciembre de 2026"
      intro="Tratamos los datos personales conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica 3/2018 (LOPDGDD). Aquí explicamos qué recogemos, para qué y cuánto tiempo lo conservamos."
    >
      <h2>1. Responsable del tratamiento</h2>
      <p>
        <strong>Formación&cia</strong>, con domicilio en Valdemorillo (Comunidad de Madrid,
        España) y correo de contacto disponible al final de esta página. No se ha designado
        Delegado de Protección de Datos por no resultar obligatorio; las consultas se atienden
        desde el correo indicado.
      </p>

      <h2>2. Qué datos tratamos y para qué</h2>
      <p>Tratamos únicamente los datos necesarios para cada finalidad:</p>
      <ul>
        <li>
          <strong>Candidaturas a ofertas:</strong> nombre, correo electrónico, teléfono
          (opcional), disponibilidad y mensaje. Finalidad: trasladar tu candidatura a la empresa
          responsable de la oferta y gestionar la comunicación.
        </li>
        <li>
          <strong>Inscripción a eventos:</strong> nombre, correo electrónico y municipio.
          Finalidad: reservar plaza, enviar confirmación y recordatorio del encuentro.
        </li>
        <li>
          <strong>Foro y comunidad:</strong> nombre o alias, contenido publicado y fecha.
          Finalidad: publicar y moderar los hilos y respuestas de la comunidad. No es necesario
          facilitar tu identidad legal.
        </li>
        <li>
          <strong>Contacto de empresas y centros:</strong> empresa, nombre, correo profesional,
          tipo de organización y mensaje. Finalidad: responder a la solicitud de colaboración.
        </li>
        <li>
          <strong>Datos técnicos de seguridad:</strong> dirección IP y marcas de tiempo en los
          registros de los formularios. Finalidad: prevenir abuso y ataques, con interés
          legítimo en la seguridad del servicio.
        </li>
      </ul>

      <h2>3. Base jurídica</h2>
      <ul>
        <li>
          <strong>Consentimiento</strong> del interesado para candidaturas, inscripciones,
          publicaciones en el foro y solicitudes de colaboración (art. 6.1.a RGPD).
        </li>
        <li>
          <strong>Interés legítimo</strong> en la seguridad del sitio y la prevención de spam
          (art. 6.1.f RGPD).
        </li>
        <li>
          <strong>Obligación legal</strong> cuando corresponda conservar información por
          requerimiento normativo (art. 6.1.c RGPD).
        </li>
      </ul>

      <h2>4. Destinatarios y encargados</h2>
      <p>
        Los datos de candidaturas se comunican a la empresa o centro que publica la oferta, ya que
        es quien gestiona el proceso de selección. Los datos técnicos y de servicio pueden ser
        tratados por proveedores de alojamiento, base de datos y correo electrónico que actúan
        como encargados del tratamiento y están sujetos a contratos conforme al art. 28 RGPD.
      </p>
      <p>
        Cuando el proveedor implique transferencias fuera del Espacio Económico Europeo, se
        aplicarán las garantías adecuadas previstas en el RGPD (decisiones de adecuación o
        cláusulas contractuales tipo). No vendemos datos personales ni los cedemos para
        publicidad de terceros.
      </p>

      <h2>5. Conservación</h2>
      <ul>
        <li>Candidaturas: 12 meses desde el envío o hasta que solicites su supresión.</li>
        <li>Inscripciones a eventos: hasta la finalización del evento y 6 meses después.</li>
        <li>Publicaciones del foro: mientras el hilo permanezca activo o hasta tu solicitud de baja.</li>
        <li>Solicitudes de empresas: 24 meses desde el último contacto.</li>
        <li>Registros técnicos de seguridad: 30 días.</li>
      </ul>

      <h2>6. Tus derechos</h2>
      <p>
        Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación del
        tratamiento, portabilidad y retirada del consentimiento escribiendo al correo de contacto.
        Indica el derecho que ejercitas y adjunta un medio que permita verificar tu identidad.
        Responderemos en el plazo máximo de un mes.
      </p>
      <p>
        Si consideras que no hemos atendido correctamente tu solicitud, puedes presentar una
        reclamación ante la <strong>Agencia Española de Protección de Datos</strong> (AEPD), C/
        Jorge Juan 6, 28001 Madrid, o a través de su sede electrónica.
      </p>

      <h2>7. Seguridad</h2>
      <p>
        Aplicamos medidas técnicas y organizativas proporcionadas al riesgo: cifrado en tránsito
        mediante HTTPS, control de acceso a la base de datos, validación estricta de entradas,
        limitación de peticiones en formularios públicos y minimización de datos. No obstante,
        ningún sistema es infalible; si detectas una vulnerabilidad, escríbenos antes de
        divulgarla.
      </p>

      <h2>8. Menores de edad</h2>
      <p>
        La comunidad se dirige a personas a partir de 16 años. Si eres menor de esa edad, necesitas
        la autorización de tu padre, madre o tutor legal para enviar candidaturas o participar en
        el foro. No recogemos conscientemente datos de menores sin esa autorización.
      </p>

      <h2>9. Cookies</h2>
      <p>
        El sitio utiliza almacenamiento esencial y, solo con tu consentimiento, analítica y
        preferencias. Consulta la <a href="/legal/cookies">política de cookies</a> para el detalle
        de categorías y cómo cambiar tu decisión.
      </p>

      <h2>10. Cambios en esta política</h2>
      <p>
        Podemos actualizar esta política para reflejar cambios normativos o de funcionamiento. La
        versión vigente es la publicada en esta página, con la fecha de actualización indicada al
        inicio.
      </p>
    </LegalPage>
  );
}
