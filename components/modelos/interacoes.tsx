"use client";

import { useState, type FormEvent } from "react";

export const modalidades = ["Pilates em aparelhos", "Pilates solo", "Atendimento individual"] as const;

export function AulaExperimental() {
  const [modalidade, setModalidade] = useState<string>(modalidades[0]);
  const [horario, setHorario] = useState("");
  const [resumo, setResumo] = useState("");

  function simular(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (horario) setResumo(`${modalidade} · ${horario}`);
  }

  return (
    <form className="modelo-form" onSubmit={simular} aria-describedby="aviso-agenda">
      <p id="aviso-agenda">Horários ilustrativos. A simulação não reserva uma aula nem envia dados.</p>
      <label>Modalidade
        <select value={modalidade} onChange={(event) => { setModalidade(event.target.value); setResumo(""); }}>
          {modalidades.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <label>Horário
        <select value={horario} onChange={(event) => { setHorario(event.target.value); setResumo(""); }} required>
          <option value="">Selecione um horário</option>
          <option>Terça, 8h</option>
          <option>Quarta, 17h</option>
          <option>Sexta, 9h</option>
        </select>
      </label>
      <button className="modelo-acao" type="submit">Simular solicitação</button>
      <div role="status">{resumo && <p className="modelo-confirmacao"><strong>Seleção da demonstração</strong><br />{resumo}</p>}</div>
    </form>
  );
}
