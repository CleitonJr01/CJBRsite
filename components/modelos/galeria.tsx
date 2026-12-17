"use client";

import { useState } from "react";
import { projetos } from "./projetos";

const filtros = ["Todos", "Residencial", "Cultural"] as const;

export function GaleriaVertice({ base }: { base: string }) {
  const [filtro, setFiltro] = useState<(typeof filtros)[number]>("Todos");
  const visiveis = projetos.filter((projeto) => filtro === "Todos" || projeto.tipo === filtro);

  return (
    <>
      <div className="vertice-filtros" role="group" aria-label="Filtrar projetos">
        {filtros.map((item) => <button key={item} type="button" aria-pressed={filtro === item} onClick={() => setFiltro(item)}>{item}</button>)}
      </div>
      <p className="vertice-contagem" aria-live="polite">{visiveis.length} {visiveis.length === 1 ? "projeto" : "projetos"}</p>
      <div className="vertice-galeria">
        {visiveis.map((projeto) => (
          <a key={projeto.id} href={`${base}/${projeto.id}`} className="vertice-projeto">
            <img src={`/demos/midia/${projeto.foto}`} alt={projeto.alt} width={1440} height={960} loading="lazy" />
            <span>{projeto.tipo}</span>
            <h2>{projeto.nome}</h2>
          </a>
        ))}
      </div>
    </>
  );
}
