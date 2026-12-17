import { GaleriaVertice } from "./galeria";
import { projetos } from "./projetos";

const links = [["Início", ""], ["Projetos", "projetos"], ["Estúdio", "estudio"], ["Contato", "contato"]] as const;

export function Vertice({ pagina, base, voltar, contato }: { pagina: string; base: string; voltar: string; contato: string }) {
  const url = (subpagina = "") => subpagina ? `${base}/${subpagina}` : base || "/";
  const projeto = projetos.find((item) => item.id === pagina);

  return (
    <div className="modelo vertice">
      <a className="modelo-skip" href="#conteudo">Pular para o conteúdo</a>
      <div className="modelo-bar"><span>Modelo Completo · Negócio fictício</span><a href={voltar}>Voltar à CJBR</a></div>
      <header className="modelo-wrap modelo-header">
        <a className="vertice-marca" href={url()}>VÉRTICE <span>ARQUITETURA</span></a>
        <nav aria-label="Navegação do escritório">{links.map(([label, slug]) => <a key={slug} href={url(slug)} aria-current={pagina === slug || (projeto && slug === "projetos") ? "page" : undefined}>{label}</a>)}</nav>
      </header>
      <main id="conteudo">
        {pagina === "" && (
          <>
            <section className="modelo-wrap vertice-abertura">
              <p className="modelo-kicker">ESCRITÓRIO CONCEITUAL · BAHIA</p>
              <h1>Arquitetura que nasce do lugar.</h1>
              <div><p>Casas e espaços culturais que partem da luz, do clima e de como as pessoas vivem.</p><a className="modelo-acao" href={url("projetos")}>Explorar projetos</a></div>
            </section>
            <a href={url("casa-entre-folhas")} className="vertice-capa">
              <img src="/demos/midia/casa.webp" alt={projetos[0].alt} width={1440} height={960} fetchPriority="high" />
              <span>Casa Entre Folhas · Ver estudo</span>
            </a>
            <section className="modelo-wrap vertice-chamada"><h2>O que o lugar pede?</h2><p>Descubra como uma residência e um pavilhão cultural respondem de formas diferentes à mesma pergunta.</p><a href={url("projetos")}>Ver o portfólio</a></section>
          </>
        )}
        {pagina === "projetos" && (
          <section className="modelo-wrap modelo-secao">
            <p className="modelo-kicker">PORTFÓLIO CONCEITUAL</p><h1>Projetos.</h1>
            <GaleriaVertice base={base} />
          </section>
        )}
        {projeto && (
          <article className="modelo-wrap modelo-secao vertice-estudo">
            <a href={url("projetos")} className="modelo-voltar">Todos os projetos</a>
            <p className="modelo-kicker">{projeto.tipo} · {projeto.lugar}</p><h1>{projeto.nome}</h1>
            <p className="vertice-resumo">{projeto.descricao}</p>
            <img src={`/demos/midia/${projeto.foto}`} alt={projeto.alt} width={1440} height={960} fetchPriority="high" />
            <div className="vertice-notas"><div><h2>Ideia do projeto</h2><p>{projeto.partido}</p></div><div><h2>Materiais</h2><p>{projeto.materiais}</p></div></div>
          </article>
        )}
        {pagina === "estudio" && (
          <section className="modelo-wrap modelo-secao vertice-interna">
            <div><p className="modelo-kicker">O ESTÚDIO</p><h1>Desenhar começa com observar.</h1></div>
            <div><p>A posição do sol, a sombra das árvores e os caminhos de quem usa o espaço orientam as primeiras decisões. Os materiais vêm depois, escolhidos para conviver com a paisagem e envelhecer com ela.</p><a className="modelo-acao" href={url("projetos")}>Ver os estudos</a></div>
          </section>
        )}
        {pagina === "contato" && (
          <section className="modelo-wrap modelo-secao vertice-interna">
            <div><p className="modelo-kicker">CONTATO</p><h1>O primeiro esboço é uma conversa.</h1></div>
            <div><p>Vértice é um projeto conceitual. Se você quer apresentar seu próprio portfólio com este modelo, converse com a CJBR Sites.</p><a className="modelo-acao" href={contato}>Conversar com a CJBR</a></div>
          </section>
        )}
      </main>
      <footer className="modelo-wrap modelo-footer"><span>Vértice Arquitetura · Projeto conceitual</span><a href={voltar}>Explorar outros modelos</a></footer>
    </div>
  );
}
