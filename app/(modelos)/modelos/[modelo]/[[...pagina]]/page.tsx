import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pulso, pulsoPaginas } from "@/components/modelos/pulso";
import { Vertice } from "@/components/modelos/vertice";
import { verticePaginas } from "@/components/modelos/projetos";

const paginas = { profissional: pulsoPaginas, completo: verticePaginas };
type Params = Promise<{ modelo: string; pagina?: string[] }>;
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.entries(paginas).flatMap(([modelo, slugs]) => slugs.map((slug) => ({ modelo, pagina: slug ? [slug] : [] })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { modelo, pagina } = await params;
  const nome = modelo === "profissional" ? "Pulso Pilates" : "Vértice Arquitetura";
  const detalhe = pagina?.[0]?.replaceAll("-", " ");
  return { title: detalhe ? `${nome} · ${detalhe} · Demonstração CJBR` : `${nome} · Demonstração CJBR` };
}

export default async function DemonstracaoPage({ params }: { params: Params }) {
  const { modelo, pagina = [] } = await params;
  const slug = pagina[0] ?? "";
  const base = `/modelos/${modelo}`;
  if (pagina.length > 1) notFound();
  if (modelo === "profissional" && pulsoPaginas.some((item) => item === slug)) {
    return <Pulso base={base} pagina={slug} voltar="/#demonstracoes" />;
  }
  if (modelo === "completo" && verticePaginas.includes(slug)) {
    return <Vertice base={base} pagina={slug} voltar="/#demonstracoes" contato="/#contato" />;
  }
  notFound();
}
