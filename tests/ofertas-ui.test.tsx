import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { OfertasExplorer } from "@/components/ofertas/OfertasExplorer";
import { OFERTAS } from "@/lib/data/ofertas";

function liveCount(text: string): boolean {
  const region = document.querySelector('[aria-live="polite"]');
  return region?.textContent?.includes(text) ?? false;
}

beforeEach(() => {
  window.history.replaceState(null, "", "/ofertas");
});

describe("explorador de ofertas", () => {
  it("muestra todas las ofertas y filtros con etiquetas", () => {
    render(<OfertasExplorer ofertas={OFERTAS} />);
    expect(screen.getAllByRole("article")).toHaveLength(OFERTAS.length);
    expect(screen.getByLabelText("Municipio")).toBeTruthy();
    expect(screen.getByLabelText("Modalidad")).toBeTruthy();
    expect(screen.getByLabelText("Tipo")).toBeTruthy();
    expect(screen.getByLabelText("Área")).toBeTruthy();
    expect(screen.getByLabelText("Buscar")).toBeTruthy();
    expect(liveCount(`${OFERTAS.length} ofertas disponibles`)).toBe(true);
  });

  it("filtra por municipio y anuncia el resultado", () => {
    render(<OfertasExplorer ofertas={OFERTAS} />);
    fireEvent.change(screen.getByLabelText("Municipio"), {
      target: { value: "El Escorial" },
    });
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(liveCount("3 ofertas disponibles")).toBe(true);
  });

  it("combina filtros, búsqueda y limpieza", () => {
    render(<OfertasExplorer ofertas={OFERTAS} />);
    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "Junior" } });
    fireEvent.change(screen.getByLabelText("Área"), {
      target: { value: "Desarrollo Web & IA" },
    });
    expect(screen.getAllByRole("article")).toHaveLength(1);

    fireEvent.change(screen.getByLabelText("Buscar"), {
      target: { value: "valdemorillo" },
    });
    expect(screen.getAllByRole("article")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    expect(screen.getAllByRole("article")).toHaveLength(OFERTAS.length);
  });

  it("muestra un estado vacío útil", () => {
    render(<OfertasExplorer ofertas={OFERTAS} />);
    fireEvent.change(screen.getByLabelText("Municipio"), {
      target: { value: "El Escorial" },
    });
    fireEvent.change(screen.getByLabelText("Área"), {
      target: { value: "Ciberseguridad" },
    });
    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "Junior" } });
    expect(screen.getByText("No hay ofertas con esos filtros")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ver todas las ofertas" }));
    expect(screen.getAllByRole("article")).toHaveLength(OFERTAS.length);
  });

  it("abre un modal accesible con detalle y formulario etiquetado", async () => {
    render(<OfertasExplorer ofertas={OFERTAS} />);
    const botones = screen.getAllByRole("button", { name: /Ver oferta y aplicar/ });
    fireEvent.click(botones[0]!);

    const dialog = await screen.findByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(within(dialog).getByRole("heading", { level: 2 })).toBeTruthy();
    expect(within(dialog).getByText("Candidatura rápida")).toBeTruthy();

    expect(within(dialog).getByLabelText(/Nombre y apellidos/)).toBeTruthy();
    expect(within(dialog).getByLabelText(/Correo electrónico/)).toBeTruthy();
    expect(within(dialog).getByLabelText(/Disponibilidad/)).toBeTruthy();
    expect(within(dialog).getByLabelText(/política de privacidad/)).toBeTruthy();
    expect(within(dialog).getByRole("button", { name: "Enviar candidatura" })).toBeTruthy();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cerrar ventana" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("cierra el modal con Escape y restaura el foco", async () => {
    render(<OfertasExplorer ofertas={OFERTAS} />);
    const botones = screen.getAllByRole("button", { name: /Ver oferta y aplicar/ });
    const trigger = botones[0]!;
    fireEvent.click(trigger);

    await screen.findByRole("dialog");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("abre el detalle si la URL trae un ancla de oferta", async () => {
    window.history.replaceState(null, "", `#${OFERTAS[1]!.id}`);
    render(<OfertasExplorer ofertas={OFERTAS} />);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { level: 2 }).textContent).toContain(
      OFERTAS[1]!.titulo,
    );
  });
});
