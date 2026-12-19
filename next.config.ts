import type { NextConfig } from "next";

const completeBase = "/esqueletos/premium";
const completeRedirects = [
  ["/sobre", "#empresa"],
  ["/faq", "/contato#faq"],
  ["/projetos/estudo-de-forma", "/projetos/controle-de-entregas"],
  ["/projetos/estudo-de-luz", "/projetos/solicitacoes-de-manutencao"],
  ["/projetos/estudo-de-composicao", "/projetos/capacidade-clinicas"],
].flatMap(([legacy, target]) => ["", ".html"].map(extension => ({
  source: `${completeBase}${legacy}${extension}`,
  destination: `${completeBase}${target}`,
  permanent: true,
})));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: { useTypeScriptCli: false },
  async headers() {
    return [
      { source: "/downloads/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/esqueletos/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] },
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
  async redirects() {
    return [
      { source: "/demos/cafe/:path*", destination: "/esqueletos/basico", permanent: false },
      { source: "/modelos/profissional/:path*", destination: "/esqueletos/profissional", permanent: false },
      { source: "/modelos/premium/:path*", destination: "/esqueletos/premium", permanent: false },
      { source: "/modelos/completo/:path*", destination: "/esqueletos/premium", permanent: false },
      { source: "/esqueletos/profissional/galeria", destination: "/esqueletos/profissional/servicos?origem=galeria", permanent: true },
      { source: "/esqueletos/profissional/galeria.html", destination: "/esqueletos/profissional/servicos?origem=galeria", permanent: true },
      ...completeRedirects,
    ];
  },
  async rewrites() {
    return [
      { source: "/esqueletos/premium/projetos/:projeto([a-z0-9-]+)", destination: "/esqueletos/premium/projetos/:projeto.html" },
      { source: "/esqueletos/:modelo(basico|profissional|premium)", destination: "/esqueletos/:modelo/index.html" },
      { source: "/esqueletos/:modelo(profissional|premium)/:pagina(sobre|servicos|portfolio|depoimentos|faq|contato)", destination: "/esqueletos/:modelo/:pagina.html" },
    ];
  },
};

export default nextConfig;
