import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AsociadoAuthForm } from "@/components/auth/AsociadoAuthForm";
import { AltaAsociadoForm } from "@/components/portal-asociado/AltaAsociadoForm";
import { OfferManager } from "@/components/portal-asociado/OfferManager";
import {
  MODALIDADES_COLABORACION,
  type AssociateOffer,
} from "@/lib/associate-types";

const { push, refresh } = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh }),
}));

beforeEach(() => {
  push.mockClear();
  refresh.mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const offer: AssociateOffer = {
  id: "aso-1",
  associateId: "assoc-1",
  titulo: "Prácticas en desarrollo web",
  municipio: "Valdemorillo",
  modalidad: "Híbrido",
  tipo: "Prácticas curriculares",
  area: "Desarrollo Web & IA",
  duracion: "4 meses",
  jornada: "Tardes",
  incorporacion: "Enero 2027",
  compensacion: "420 €/mes",
  descripcion: "Vacante real para alumnado de FP.",
  responsabilidades: [],
  requisitos: [],
  plazas: 2,
  estado: "review",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

describe("alta de entidad asociada", () => {
  it("muestra los campos obligatorios del alta", () => {
    render(<AltaAsociadoForm />);

    expect(screen.getByLabelText(/Razón social/)).toBeTruthy();
    expect(screen.getByLabelText(/CIF\/NIF/)).toBeTruthy();
    expect(screen.getByLabelText(/Tipo de entidad/)).toBeTruthy();
    expect(screen.getByLabelText(/Municipio/)).toBeTruthy();
    expect(screen.getByLabelText(/Persona de contacto/)).toBeTruthy();
    expect(screen.getByLabelText(/Correo corporativo/)).toBeTruthy();
    expect(screen.getByLabelText(/Contraseña/)).toBeTruthy();
    for (const modalidad of MODALIDADES_COLABORACION) {
      expect(screen.getByLabelText(modalidad)).toBeTruthy();
    }
    expect(screen.getByLabelText(/He leído y acepto/)).toBeTruthy();
  });

  it("envía el alta y redirige al portal asociado", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 201,
      json: async () => ({ ok: true, redirect: "/portal-asociado" }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    render(<AltaAsociadoForm />);

    fireEvent.change(screen.getByLabelText(/Razón social/), {
      target: { value: "Sierra Formación S.L." },
    });
    fireEvent.change(screen.getByLabelText(/CIF\/NIF/), {
      target: { value: "B12345678" },
    });
    fireEvent.change(screen.getByLabelText(/Tipo de entidad/), {
      target: { value: "Centro formativo / Academia" },
    });
    fireEvent.change(screen.getByLabelText(/Municipio/), {
      target: { value: "Valdemorillo" },
    });
    fireEvent.change(screen.getByLabelText(/Persona de contacto/), {
      target: { value: "Ana Torres" },
    });
    fireEvent.change(screen.getByLabelText(/Correo corporativo/), {
      target: { value: "alta@aulasierra.example" },
    });
    fireEvent.change(screen.getByLabelText(/Contraseña/), {
      target: { value: "Sierra2026" },
    });
    fireEvent.click(screen.getByLabelText(MODALIDADES_COLABORACION[0]));
    fireEvent.click(screen.getByLabelText(/He leído y acepto/));
    fireEvent.submit(
      screen
        .getByRole("button", { name: "Solicitar alta como entidad asociada" })
        .closest("form") as HTMLFormElement,
    );

    await waitFor(() => expect(push).toHaveBeenCalledWith("/portal-asociado"));
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/asociados/registro");
    expect(JSON.parse(String(init.body))).toMatchObject({
      razonSocial: "Sierra Formación S.L.",
      rgpd: true,
      modalidades: [MODALIDADES_COLABORACION[0]],
    });
  });
});

describe("acceso de entidad", () => {
  it("envía las credenciales al endpoint de asociados", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, redirect: "/portal-asociado" }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    render(<AsociadoAuthForm />);

    fireEvent.change(screen.getByLabelText(/Correo corporativo/), {
      target: { value: "alta@aulasierra.example" },
    });
    fireEvent.change(screen.getByLabelText(/Contraseña/), {
      target: { value: "Sierra2026" },
    });
    fireEvent.submit(
      screen.getByRole("button", { name: "Entrar al portal asociado" }).closest("form") as HTMLFormElement,
    );

    await waitFor(() => expect(push).toHaveBeenCalledWith("/portal-asociado"));
    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url).toBe("/api/asociados/login");
  });
});

describe("gestor de vacantes", () => {
  it("bloquea publicar mientras el convenio no está activo", () => {
    render(
      <OfferManager
        offers={[offer]}
        candidatesByOffer={{
          "aso-1": [
            {
              id: "c1",
              offerId: "aso-1",
              name: "Lucía Gómez",
              email: "lucia@example.com",
              availability: "En 1-3 meses",
              message: "Me interesa la vacante.",
              status: "new",
              createdAt: "2026-12-02T00:00:00.000Z",
            },
          ],
        }}
        convenioActive={false}
      />,
    );

    const publish = screen.getByRole("button", { name: "Publicar en /ofertas" });
    expect((publish as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/lucia@example\.com/)).toBeTruthy();
    expect(screen.getByText(/Convenio en validación/)).toBeTruthy();
  });

  it("permite enviar un borrador a revisión", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, message: "Vacante actualizada." }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    render(
      <OfferManager
        offers={[{ ...offer, estado: "draft" }]}
        candidatesByOffer={{}}
        convenioActive={false}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Enviar a revisión" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/asociados/ofertas/aso-1");
    expect(JSON.parse(String(init.body))).toEqual({ estado: "review" });
  });
});
