"use client";

import { useMemo, useState } from "react";

import { Icon } from "@/components/icons";
import { Modal } from "@/components/Modal";
import { CandidaturaForm } from "@/components/ofertas/CandidaturaForm";
import {
  contarActivos,
  FILTROS_VACIOS,
  filtrarOfertas,
  ordenarOfertas,
  type OfertaFiltros,
} from "@/lib/filters";
import { formatFecha } from "@/lib/format";
import { navigateHash, useHash } from "@/lib/hash-store";
import { AREAS, MODALIDADES, MUNICIPIOS, TIPOS_OFERTA } from "@/lib/site";
import {
  badgeCobalt,
  badgeAccent,
  btnPrimary,
  btnSecondary,
  btnSmall,
  card,
  input,
} from "@/lib/styles";
import type { Oferta } from "@/lib/types";

interface Props {
  ofertas: Oferta[];
  studentName?: string | null;
  studentEmail?: string | null;
}

function SelectFilter({
  id,
  labelText,
  value,
  options,
  allLabel,
  onChange,
}: {
  id: string;
  labelText: string;
  value: string;
  options: readonly string[];
  allLabel: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-600"
      >
        {labelText}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${input} mt-1.5 py-2`}
      >
        <option value={allLabel}>{allLabel}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export function OfertasExplorer({
  ofertas,
  studentName = null,
  studentEmail = null,
}: Props) {
  const [filtros, setFiltros] = useState<OfertaFiltros>(FILTROS_VACIOS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const hash = useHash();

  const resultados = useMemo(
    () => ordenarOfertas(filtrarOfertas(ofertas, filtros)),
    [ofertas, filtros],
  );

  const selected =
    ofertas.find((oferta) => oferta.id === (selectedId ?? hash)) ?? null;
  const activos = contarActivos(filtros);

  function openOferta(id: string) {
    setSelectedId(id);
    navigateHash(id);
  }

  function closeOferta() {
    setSelectedId(null);
    navigateHash("");
  }

  function update<K extends keyof OfertaFiltros>(key: K, value: OfertaFiltros[K]) {
    setFiltros((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="shell py-10 sm:py-14">
      <div className={`${card} p-4 sm:p-5`}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <SelectFilter
            id="filtro-municipio"
            labelText="Municipio"
            value={filtros.municipio}
            options={MUNICIPIOS}
            allLabel="Todos"
            onChange={(value) => update("municipio", value)}
          />
          <SelectFilter
            id="filtro-modalidad"
            labelText="Modalidad"
            value={filtros.modalidad}
            options={MODALIDADES}
            allLabel="Todas"
            onChange={(value) => update("modalidad", value)}
          />
          <SelectFilter
            id="filtro-tipo"
            labelText="Tipo"
            value={filtros.tipo}
            options={TIPOS_OFERTA}
            allLabel="Todos"
            onChange={(value) => update("tipo", value)}
          />
          <SelectFilter
            id="filtro-area"
            labelText="Área"
            value={filtros.area}
            options={AREAS}
            allLabel="Todas"
            onChange={(value) => update("area", value)}
          />
          <div>
            <label
              htmlFor="filtro-texto"
              className="block text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-600"
            >
              Buscar
            </label>
            <input
              id="filtro-texto"
              type="search"
              placeholder="Empresa o puesto"
              value={filtros.texto ?? ""}
              onChange={(event) => update("texto", event.target.value)}
              className={`${input} mt-1.5 py-2`}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-surface-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-700" aria-live="polite" aria-atomic="true">
            <span className="font-semibold text-ink-900">{resultados.length}</span>{" "}
            {resultados.length === 1 ? "oferta disponible" : "ofertas disponibles"}
            {activos > 0 ? ` · ${activos} filtros activos` : ""}
          </p>
          {activos > 0 || filtros.texto ? (
            <button
              type="button"
              onClick={() => setFiltros(FILTROS_VACIOS)}
              className={btnSmall}
            >
              Limpiar filtros
            </button>
          ) : null}
        </div>
      </div>

      {resultados.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-surface-300 bg-white p-10 text-center">
          <p className="font-display text-xl font-semibold text-ink-900">
            No hay ofertas con esos filtros
          </p>
          <p className="mt-2 text-sm text-ink-700">
            Prueba con otro municipio o modalidad. Publicamos nuevas ofertas cada semana.
          </p>
          <button
            type="button"
            onClick={() => setFiltros(FILTROS_VACIOS)}
            className={`${btnSecondary} mt-5`}
          >
            Ver todas las ofertas
          </button>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 lg:grid-cols-2">
          {resultados.map((oferta) => (
            <li key={oferta.id} id={oferta.id} className="scroll-mt-28">
              <article className={`${card} card-hover flex h-full flex-col p-5 sm:p-6`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={badgeCobalt}>{oferta.tipo}</span>
                  <span className={badgeAccent}>{oferta.area}</span>
                  {oferta.destacada ? (
                    <span className="text-[0.68rem] font-semibold uppercase tracking-wide text-accent-700">
                      Destacada
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-ink-900">
                  <button
                    type="button"
                    onClick={() => openOferta(oferta.id)}
                    className="text-left hover:text-accent-800"
                  >
                    {oferta.titulo}
                  </button>
                </h3>
                <p className="mt-1 text-sm font-medium text-ink-700">
                  {oferta.empresa} · {oferta.empresaTipo}
                </p>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-700">
                  {oferta.descripcion}
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-surface-100 pt-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <dt className="sr-only">Municipio</dt>
                    <Icon name="pin" className="size-3.5 text-accent-600" />
                    <dd className="text-ink-700">
                      {oferta.municipio} · {oferta.modalidad}
                    </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="sr-only">Duración</dt>
                    <Icon name="clock" className="size-3.5 text-accent-600" />
                    <dd className="text-ink-700">{oferta.duracion}</dd>
                  </div>
                  <div className="col-span-2 flex items-baseline justify-between gap-3">
                    <dt className="sr-only">Compensación</dt>
                    <dd className="font-semibold text-accent-800">{oferta.compensacion}</dd>
                    <dd className="text-ink-500">
                      {oferta.plazas} {oferta.plazas === 1 ? "plaza" : "plazas"}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => openOferta(oferta.id)}
                  className={`${btnPrimary} mt-5 w-full sm:w-auto sm:self-start`}
                >
                  Ver oferta y aplicar
                  <Icon name="arrow" className="size-4" />
                  <span className="sr-only">: {oferta.titulo}</span>
                </button>
              </article>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(selected)} onClose={closeOferta} labelledBy="oferta-titulo">
        {selected ? (
          <div className="max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl">
            <div className="border-b border-surface-200 bg-surface-50 p-6 pr-16 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className={badgeCobalt}>{selected.tipo}</span>
                <span className={badgeAccent}>{selected.area}</span>
                <span className="text-xs font-medium text-ink-600">
                  {selected.municipio} · {selected.modalidad}
                </span>
              </div>
              <h2
                id="oferta-titulo"
                className="mt-3 font-display text-2xl font-semibold leading-tight text-ink-900"
              >
                {selected.titulo}
              </h2>
              <p className="mt-2 text-sm font-medium text-ink-700">
                {selected.empresa} · {selected.empresaTipo}
              </p>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-surface-200 bg-white p-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    Compensación
                  </dt>
                  <dd className="mt-1 font-semibold text-accent-800">{selected.compensacion}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    Duración
                  </dt>
                  <dd className="mt-1 text-ink-800">{selected.duracion}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    Jornada
                  </dt>
                  <dd className="mt-1 text-ink-800">{selected.jornada}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    Incorporación
                  </dt>
                  <dd className="mt-1 text-ink-800">{selected.incorporacion}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    Plazas
                  </dt>
                  <dd className="mt-1 text-ink-800">{selected.plazas}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    Publicada
                  </dt>
                  <dd className="mt-1 text-ink-800">{formatFecha(selected.publicada)}</dd>
                </div>
              </dl>

              <section aria-labelledby="detalle-descripcion">
                <h3
                  id="detalle-descripcion"
                  className="font-display text-lg font-semibold text-ink-900"
                >
                  La oferta
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{selected.descripcion}</p>
              </section>

              <div className="grid gap-6 sm:grid-cols-2">
                <section aria-labelledby="detalle-responsabilidades">
                  <h3
                    id="detalle-responsabilidades"
                    className="font-display text-base font-semibold text-ink-900"
                  >
                    Qué vas a hacer
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm text-ink-700">
                    {selected.responsabilidades.map((item) => (
                      <li key={item} className="flex gap-2">
                        <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
                <section aria-labelledby="detalle-requisitos">
                  <h3
                    id="detalle-requisitos"
                    className="font-display text-base font-semibold text-ink-900"
                  >
                    Qué pedimos
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm text-ink-700">
                    {selected.requisitos.map((item) => (
                      <li key={item} className="flex gap-2">
                        <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <section aria-labelledby="detalle-extras">
                <h3 id="detalle-extras" className="font-display text-base font-semibold text-ink-900">
                  Qué te llevas
                </h3>
                <ul className="mt-2 grid gap-2 text-sm text-ink-700 sm:grid-cols-2">
                  {selected.extras.map((item) => (
                    <li key={item} className="flex gap-2">
                      <Icon name="spark" className="mt-0.5 size-4 shrink-0 text-cobalt-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section
                aria-labelledby="candidatura-titulo"
                className="rounded-2xl border border-surface-200 bg-surface-50 p-5 sm:p-6"
              >
                <h3
                  id="candidatura-titulo"
                  className="font-display text-lg font-semibold text-ink-900"
                >
                  Candidatura rápida
                </h3>
                <p className="mt-1 text-sm text-ink-700">
                  Se envía directamente a {selected.empresa}. Sin intermediarios.
                </p>
                <div className="mt-4">
                  <CandidaturaForm
                    oferta={selected}
                    studentName={studentName}
                    studentEmail={studentEmail}
                  />
                </div>
              </section>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
