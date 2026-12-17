import { AulaExperimental } from "./interacoes";

export const pulsoPaginas = ["", "modalidades", "estudio", "contato"] as const;
const opcoes = [
  { titulo: "Pilates em aparelhos", detalhe: "Reformer e acessórios ajudam a dosar resistência e apoio. As aulas acompanham o ritmo de cada pessoa.", formato: "Grupos pequenos" },
  { titulo: "Pilates solo", detalhe: "Uma prática guiada com movimentos no colchonete, acessórios leves e atenção à respiração.", formato: "Aula em grupo" },
  { titulo: "Atendimento individual", detalhe: "Uma sessão dedicada a entender como você se movimenta e adaptar os exercícios ao seu momento.", formato: "Sessão individual" },
];

const links = [["Início", ""], ["Modalidades", "modalidades"], ["O estúdio", "estudio"], ["Contato", "contato"]] as const;

function FotoEstudio({ prioridade = false }: { prioridade?: boolean }) {
  return (
    <img className="pulso-foto" src="/demos/midia/pilates.webp" alt="Aluna praticando Pilates no reformer em um estúdio iluminado" width={1440} height={1080} fetchPriority={prioridade ? "high" : undefined} loading={prioridade ? undefined : "lazy"} />
  );
}

export function Pulso({ pagina, base, voltar }: { pagina: string; base: string; voltar: string }) {
  const url = (subpagina = "") => subpagina ? `${base}/${subpagina}` : base || "/";
  return (
    <div className="modelo pulso">
      <a className="modelo-skip" href="#conteudo">Pular para o conteúdo</a>
      <div className="modelo-bar"><span>Modelo Profissional · Negócio fictício</span><a href={voltar}>Voltar à CJBR</a></div>
      <header className="modelo-wrap modelo-header">
        <a href={url()} className="pulso-marca">pulso<span>ESTÚDIO DE PILATES</span></a>
        <nav aria-label="Navegação do estúdio">{links.map(([label, slug]) => <a href={url(slug)} key={slug} aria-current={pagina === slug ? "page" : undefined}>{label}</a>)}</nav>
      </header>
      <main id="conteudo">
        {pagina === "" && (
          <>
            <section className="modelo-wrap pulso-hero">
              <div>
                <p className="modelo-kicker">PILATES EM PEQUENOS GRUPOS</p>
                <h1>Movimento no seu ritmo.</h1>
                <p>Um estúdio para começar, retomar ou aprofundar a prática de Pilates com atenção a cada movimento.</p>
                <a href={url("modalidades")} className="modelo-acao">Ver modalidades</a>
              </div>
              <FotoEstudio prioridade />
            </section>
            <section className="pulso-faixa"><div className="modelo-wrap pulso-faixa-grid">
              <div><h2>Por onde começar?</h2><p>Uma primeira aula para conhecer os aparelhos e conversar sobre sua rotina.</p></div>
              <a className="modelo-acao" href={url("contato")}>Experimentar o contato</a>
            </div></section>
          </>
        )}
        {pagina === "modalidades" && (
          <section className="modelo-wrap modelo-secao">
            <p className="modelo-kicker">AS AULAS DO PULSO</p><h1>Encontre sua prática.</h1>
            <div className="pulso-opcoes">{opcoes.map((opcao) => (
              <article key={opcao.titulo}><span>{opcao.formato}</span><h2>{opcao.titulo}</h2><p>{opcao.detalhe}</p></article>
            ))}</div>
            <a className="modelo-acao" href={url("contato")}>Ver horários de exemplo</a>
          </section>
        )}
        {pagina === "estudio" && (
          <section className="modelo-wrap pulso-hero">
            <div><p className="modelo-kicker">O ESTÚDIO</p><h1>Espaço para se mover.</h1><p>Luz natural, aparelhos com ajustes graduais e espaço para aulas de solo. A proposta do Pulso é oferecer um ambiente tranquilo para aprender a prática.</p><a className="modelo-acao" href={url("modalidades")}>Conhecer as aulas</a></div>
            <FotoEstudio prioridade />
          </section>
        )}
        {pagina === "contato" && (
          <section className="modelo-wrap modelo-secao pulso-contato">
            <div><p className="modelo-kicker">PRIMEIRA AULA</p><h1>Vamos começar?</h1><p>Veja como seria escolher uma modalidade e solicitar uma aula experimental pelo site.</p></div>
            <AulaExperimental />
          </section>
        )}
      </main>
      <footer className="modelo-wrap modelo-footer"><span>Pulso Pilates · Projeto conceitual</span><a href={voltar}>Explorar outros modelos</a></footer>
    </div>
  );
}
