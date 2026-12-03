import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AuthForm } from "@/components/auth/AuthForm";
import { SiteHeader } from "@/components/SiteHeader";
import { AREAS_INTERES } from "@/lib/student-types";

const { push, refresh } = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/unirme",
  useRouter: () => ({ push, refresh }),
}));

beforeEach(() => {
  push.mockClear();
  refresh.mockClear();
  window.localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("formulario de alta", () => {
  it("muestra todos los campos obligatorios del registro", () => {
    render(<AuthForm mode="register" />);

    expect(screen.getByLabelText(/Nombre completo/)).toBeTruthy();
    expect(screen.getByLabelText(/Correo electrónico/)).toBeTruthy();
    expect(screen.getByLabelText(/Contraseña/)).toBeTruthy();
    expect(screen.getByLabelText(/Municipio/)).toBeTruthy();
    expect(screen.getByLabelText(/Perfil/)).toBeTruthy();
    expect(screen.getByLabelText(/Nivel/)).toBeTruthy();
    for (const area of AREAS_INTERES) {
      expect(screen.getByLabelText(area)).toBeTruthy();
    }
    expect(screen.getByLabelText(/He leído y acepto/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Crear mi cuenta gratis" })).toBeTruthy();
  });

  it("envía el alta a la API y redirige al campus", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, redirect: "/mi-campus" }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    render(<AuthForm mode="register" />);

    fireEvent.change(screen.getByLabelText(/Nombre completo/), {
      target: { value: "Lucía Gómez Pérez" },
    });
    fireEvent.change(screen.getByLabelText(/Correo electrónico/), {
      target: { value: "lucia@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Contraseña/), {
      target: { value: "Sierra2026" },
    });
    fireEvent.change(screen.getByLabelText(/Municipio/), {
      target: { value: "Valdemorillo" },
    });
    fireEvent.change(screen.getByLabelText(/Perfil/), {
      target: { value: "Estudiante" },
    });
    fireEvent.change(screen.getByLabelText(/Nivel/), {
      target: { value: "Desde cero" },
    });
    fireEvent.click(screen.getByLabelText("IA Aplicada"));
    fireEvent.click(screen.getByLabelText(/He leído y acepto/));
    fireEvent.click(screen.getByRole("button", { name: "Crear mi cuenta gratis" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/alumnos/registro");
    const body = JSON.parse(String(init.body)) as {
      areas: string[];
      rgpd: boolean;
      municipality: string;
    };
    expect(body.areas).toEqual(["IA Aplicada"]);
    expect(body.rgpd).toBe(true);
    expect(body.municipality).toBe("Valdemorillo");

    await waitFor(() => expect(push).toHaveBeenCalledWith("/mi-campus"));
  });

  it("muestra el error del servidor sin redirigir", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 409,
        json: async () => ({ ok: false, errors: { _: "Correo o contraseña incorrectos." } }),
      })),
    );

    render(<AuthForm mode="login" />);
    fireEvent.change(screen.getByLabelText(/Correo electrónico/), {
      target: { value: "lucia@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Contraseña/), {
      target: { value: "Sierra2026" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Entrar a Mi Campus" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(push).not.toHaveBeenCalled();
  });
});

describe("cabecera con sesión", () => {
  it("muestra el nombre, Mi Campus y Cerrar sesión", () => {
    render(<SiteHeader studentName="Lucía Gómez Pérez" />);
    expect(screen.getByText("Hola, Lucía")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Mi Campus" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cerrar sesión" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Entrar" })).toBeNull();
  });

  it("sin sesión ofrece Entrar y el alta", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "Entrar" })).toBeTruthy();
    expect(
      screen.getAllByRole("link", { name: "Unirme gratis a la comunidad" }).length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole("link", { name: "Mi Campus" })).toBeNull();
  });
});
