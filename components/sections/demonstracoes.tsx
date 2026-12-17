import { modelos } from "@/components/modelos/catalogo";

export function Demonstracoes() {
  return (
    <section id="demonstracoes" className="section section-tint">
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">DEMONSTRAÇÕES</span>
            <h2>Explore um site por dentro.</h2>
          </div>
          <p>Navegue por três exemplos de como cada plano pode funcionar. Os negócios são fictícios.</p>
        </div>
        <div className="demo-gallery">
          {modelos.map((modelo) => (
            <article key={modelo.id} className="demo-card">
              <img src={`/demos/midia/${modelo.foto}`} alt={modelo.alt} width={640} height={400} loading="lazy" decoding="async" />
              <div className="demo-card-copy">
                <span className="demo-plan">{modelo.plano} · {modelo.abordagem}</span>
                <h3>{modelo.nome}</h3>
                <p>{modelo.descricao}</p>
                <a className="button button-outline" href={modelo.href} aria-label={`Abrir demonstração: ${modelo.nome}`}>Abrir demonstração</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
