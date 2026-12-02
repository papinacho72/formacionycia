import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CookieConsent } from "@/components/CookieConsent";
import { Modal } from "@/components/Modal";
import { ObfuscatedEmail } from "@/components/ObfuscatedEmail";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { CONSENT_STORAGE_KEY, parseConsent } from "@/lib/consent";
import { buildEmail } from "@/lib/email";

vi.mock("next/navigation", () => ({
  usePathname: () => "/ofertas",
}));

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, "", "/ofertas");
});

describe("cabecera y navegación", () => {
  it("usa landmarks, cinco enlaces y estado activo accesible", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("banner")).toBeTruthy();

    const nav = screen.getByRole("navigation", { name: "Navegación principal" });
    expect(within(nav).getAllByRole("link")).toHaveLength(5);

    const active = within(nav).getByRole("link", { name: "Prácticas y empleo" });
    expect(active.getAttribute("aria-current")).toBe("page");

    const cta = screen.getAllByRole("link", { name: "Unirme gratis a la comunidad" });
    expect(cta.length).toBeGreaterThanOrEqual(1);
  });

  it("abre y cierra el menú móvil con aria-expanded y Escape", () => {
    render(<SiteHeader />);
    const toggle = screen.getByRole("button", { name: "Abrir menú de navegación" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBe("menu-movil");

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("navigation", { name: "Navegación móvil" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "Navegación móvil" })).toBeNull();
  });
});

describe("pie de página", () => {
  it("incluye ecosistema, legal y contacto", async () => {
    render(<SiteFooter />);
    expect(screen.getByRole("contentinfo")).toBeTruthy();

    const eco = screen.getByRole("navigation", { name: "Ecosistema &cia" });
    const web = within(eco).getByRole("link", { name: "Web&cia" });
    expect(web.getAttribute("rel")).toContain("noopener");
    expect(web.getAttribute("href")).toContain("webcia.com");

    expect(within(eco).getByText(/Formación&cia/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Aviso legal" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Privacidad" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Preferencias de cookies" })).toBeTruthy();

    const emailLink = await screen.findByText(buildEmail());
    expect(emailLink).toBeTruthy();
  });

  it("el HTML de servidor no contiene el correo literal", () => {
    const html = renderToStaticMarkup(<ObfuscatedEmail />);
    expect(html).not.toContain(buildEmail());
    expect(html).toContain("[arroba]");
    expect(html).toContain("data-obfuscated");
  });
});

describe("banner de consentimiento", () => {
  it("aparece sin decisión previa y no activa analítica al rechazar", async () => {
    render(<CookieConsent />);
    expect(await screen.findByText("Tu privacidad, sin letra pequeña")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Solo esenciales" }));

    await waitFor(() => {
      expect(screen.queryByText("Tu privacidad, sin letra pequeña")).toBeNull();
    });

    const record = parseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
    expect(record?.categories.necessary).toBe(true);
    expect(record?.categories.analytics).toBe(false);
    expect(record?.categories.marketing).toBe(false);
  });

  it("acepta todo y versiona la decisión", async () => {
    render(<CookieConsent />);
    await screen.findByText("Tu privacidad, sin letra pequeña");
    fireEvent.click(screen.getByRole("button", { name: "Aceptar todo" }));

    await waitFor(() => {
      const record = parseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
      expect(record?.categories.analytics).toBe(true);
      expect(record?.categories.preferences).toBe(true);
    });
  });

  it("permite configurar y guardar una selección parcial", async () => {
    render(<CookieConsent />);
    await screen.findByText("Tu privacidad, sin letra pequeña");
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));

    const necessary = screen.getByRole("checkbox", { name: /Esenciales/ }) as HTMLInputElement;
    const analytics = screen.getByRole("checkbox", { name: /^Analítica/ }) as HTMLInputElement;
    expect(necessary.disabled).toBe(true);
    expect(necessary.checked).toBe(true);
    expect(analytics.checked).toBe(false);

    fireEvent.click(analytics);
    fireEvent.click(screen.getByRole("button", { name: "Guardar selección" }));

    await waitFor(() => {
      const record = parseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
      expect(record?.categories.analytics).toBe(true);
      expect(record?.categories.preferences).toBe(false);
    });
  });

  it("no muestra el banner si ya existe una decisión válida", async () => {
    window.localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        version: "1.0",
        timestamp: "2026-12-02T10:00:00.000Z",
        categories: { necessary: true, analytics: false, preferences: false, marketing: false },
      }),
    );
    render(<CookieConsent />);
    await waitFor(() => {
      expect(screen.queryByText("Tu privacidad, sin letra pequeña")).toBeNull();
    });
  });
});

describe("modal accesible", () => {
  it("conserva el foco del formulario cuando el padre se vuelve a renderizar", () => {
    const view = (onClose: () => void) => (
      <Modal open onClose={onClose} labelledBy="modal-test-title" size="md">
        <h2 id="modal-test-title">Formulario</h2>
        <input aria-label="Campo de prueba" />
      </Modal>
    );

    const { rerender } = render(view(() => {}));
    const input = screen.getByLabelText("Campo de prueba");
    input.focus();
    expect(document.activeElement).toBe(input);

    // A parent state update (e.g. typing) produces a new onClose identity.
    rerender(view(() => {}));
    expect(document.activeElement).toBe(input);
    expect(screen.getByRole("dialog").getAttribute("aria-modal")).toBe("true");
  });
});

describe("estructura del documento", () => {
  it("el layout declara idioma, main y orden de landmarks", () => {
    const layout = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8");
    expect(layout).toContain('<html lang="es">');
    expect(layout).toContain('id="contenido"');
    expect(layout.indexOf("<SkipLink />")).toBeLessThan(layout.indexOf("<SiteHeader />"));
    expect(layout.indexOf("<SiteHeader />")).toBeLessThan(layout.indexOf("<main"));
    expect(layout.indexOf("<main")).toBeLessThan(layout.indexOf("<SiteFooter />"));
  });

  it("el enlace de salto apunta al contenido principal", () => {
    render(<SkipLink />);
    const skip = screen.getByRole("link", { name: "Saltar al contenido principal" });
    expect(skip.getAttribute("href")).toBe("#contenido");
  });
});
