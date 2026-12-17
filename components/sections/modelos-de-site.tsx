import { modelosDeSite } from "@/data/modelos";

export function ModelosDeSite() {
  return (
    <section id="demonstracoes" className="section section-tint">
      <div className="container">
        <div className="section-heading">
          <h2>Modelos de site</h2>
          <p>Abra os esqueletos Básico, Profissional e Premium para ver a estrutura de cada plano. Os textos e imagens são exemplos para personalizar.</p>
        </div>
        <div className="modelos-grid">
          {modelosDeSite.map(({ nome, plano, detalhes, caminho }) => (
            <article className="modelo-resumo" key={nome}>
              <h3>{nome}</h3>
              <p className="modelo-plano">Plano {plano}</p>
              <p>{detalhes}</p>
              <a className="button button-outline" href={caminho}>Abrir modelo {nome}</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
