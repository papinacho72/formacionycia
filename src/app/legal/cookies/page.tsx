import type { Metadata } from "next";

import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { LegalPage } from "@/components/LegalPage";
import { buildPageSocial } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Política de cookies",
  description:
    "Política de cookies de Formación&cia: almacenamiento esencial, analítica y preferencias. Ningún elemento no esencial se activa antes de tu consentimiento.",
  alternates: { canonical: "/legal/cookies" },
  robots: { index: true, follow: true },
  ...buildPageSocial("/legal/cookies", "Política de cookies · Formación&cia", "Política de cookies de Formación&cia: consentimiento previo y categorías."),
};

export default function CookiesPage() {
  return (
    <LegalPage
      title="Política de cookies"
      breadcrumb="Cookies"
      updated="2 de diciembre de 2026"
      intro="En Formación&cia usamos el mínimo almacenamiento posible. Nada no esencial se carga antes de que decidas, y puedes cambiar tu elección cuando quieras."
    >
      <h2>1. Qué es una cookie y qué usamos</h2>
      <p>
        Una cookie es un pequeño archivo que un sitio guarda en tu navegador. También usamos
        almacenamiento local (<em>localStorage</em>) para recordar tu decisión de consentimiento.
        No utilizamos cookies publicitarias de terceros.
      </p>

      <h2>2. Categorías</h2>
      <h3>Esenciales (siempre activas)</h3>
      <p>
        Permiten que la web funcione y recuerdan tu propia decisión de consentimiento para no
        volver a preguntarte en cada visita. Se apoyan en el interés legítimo de prestar el
        servicio solicitado y no requieren consentimiento previo.
      </p>
      <ul>
        <li>
          <strong>fyc-consent</strong> · almacenamiento local · guarda la versión, la fecha y las
          categorías aceptadas · duración indefinida hasta que borres los datos del navegador.
        </li>
        <li>
          <strong>Cookies de seguridad y sesión</strong> · estrictamente necesarias para proteger
          los formularios frente a abuso · duración de la sesión.
        </li>
      </ul>

      <h3>Analítica (opcional)</h3>
      <p>
        Medición agregada de páginas visitadas para entender qué contenidos resultan útiles. Solo
        se activa si marcas la casilla de analítica en el banner o en la configuración. Si no la
        aceptas, no se carga ninguna herramienta de medición.
      </p>

      <h3>Preferencias (opcional)</h3>
      <p>
        Permiten recordar ajustes de navegación, como filtros de la bolsa de empleo o el formato de
        eventos. Sin consentimiento, estos ajustes se pierden al cerrar la pestaña.
      </p>

      <h3>Comunicaciones (opcional)</h3>
      <p>
        Medición de campañas de captación de la comunidad. Actualmente no hay ninguna campaña
        activa; la categoría existe para que puedas decidir con transparencia si algún día se
        activa.
      </p>

      <h2>3. Cómo funciona el consentimiento</h2>
      <p>
        Al entrar por primera vez verás un banner con tres opciones: aceptar todo, solo esenciales
        o configurar. Ninguna categoría opcional se activa antes de que pulses un botón. Si
        rechazas, la web funciona igual; únicamente se pierden las mejoras de medición y
        preferencias.
      </p>
      <p>
        Puedes revisar o retirar tu consentimiento en cualquier momento desde{" "}
        <CookieSettingsButton className="font-semibold text-accent-700 underline underline-offset-2" />
        {" "}en el pie de página, o borrando los datos del sitio en tu navegador.
      </p>

      <h2>4. Cómo desactivar cookies en tu navegador</h2>
      <ul>
        <li>Chrome: Configuración → Privacidad y seguridad → Cookies y otros datos de sitios.</li>
        <li>Firefox: Ajustes → Privacidad y seguridad → Cookies y datos del sitio.</li>
        <li>Safari: Ajustes → Privacidad → Gestionar datos de sitios web.</li>
        <li>Edge: Configuración → Cookies y permisos del sitio.</li>
      </ul>
      <p>
        Bloquear todo el almacenamiento puede impedir que recordemos tu decisión y que algunos
        formularios funcionen correctamente.
      </p>

      <h2>5. Actualizaciones</h2>
      <p>
        Si incorporamos nuevas categorías o proveedores, actualizaremos esta página y volveremos a
        solicitar tu consentimiento cuando sea necesario. La fecha de última actualización aparece
        al inicio del documento.
      </p>
    </LegalPage>
  );
}
