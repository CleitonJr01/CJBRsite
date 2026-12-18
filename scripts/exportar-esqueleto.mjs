import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const origem = resolve(process.argv[2] ?? join(site, ".."));
const destinos = {
  basico: ["Basico", "Básico"],
  profissional: ["Profissional", "Profissional"],
  premium: ["Premium", "Premium"],
};
const id = process.argv[3];
if (!Object.hasOwn(destinos, id)) {
  throw new Error("Uso: node scripts/exportar-esqueleto.mjs <pasta com os originais> <basico|profissional|premium>");
}
const [pasta, nome] = destinos[id];
const fonte = join(origem, pasta);
const prefixo = `/esqueletos/${id}`;
const publicacao = join(site, "public", "esqueletos", id);
const temporario = await mkdtemp(join(site, "..", `.cjbr-esqueleto-${id}-`));
const estilo = '<style>.cjbr-template-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 18px;padding:10px clamp(16px,5vw,80px);background:#131b28;color:#fff;font:600 14px/1.45 system-ui,sans-serif}.cjbr-template-bar a{color:#fff;text-decoration:underline;text-underline-offset:3px}.cjbr-template-bar a:focus-visible{outline:2px solid #fff;outline-offset:4px}</style>';
const faixa = `<div class="cjbr-template-bar"><span>Esqueleto ${nome} · Prévia do modelo original</span><a href="/#demonstracoes">Voltar aos modelos da CJBR</a></div>`;

async function editar(arquivo, transformar) {
  const caminho = join(temporario, arquivo);
  const original = await readFile(caminho, "utf8");
  await writeFile(caminho, transformar(original));
}

async function adaptarCodigo(diretorio) {
  for (const entrada of await readdir(join(temporario, diretorio), { withFileTypes: true })) {
    const nomeArquivo = join(diretorio, entrada.name);
    if (entrada.isDirectory()) await adaptarCodigo(nomeArquivo);
    else if (/\.(?:tsx?|css)$/.test(entrada.name)) {
      await editar(nomeArquivo, (texto) => texto
        .replace(/(["'`])(\/(?:images\/|favicon\.svg))/g, `$1${prefixo}$2`)
        .replace(/(import\s+\w+\s+from\s+)(["'])next\/link\2/g, '$1$2@/components/link-de-previa$2'));
    }
  }
}

async function escreverLinkDePrevia() {
  // A vitrine hospeda arquivos estáticos. Use navegação por documento para
  // evitar que requisições RSC das prévias caiam no roteador da aplicação.
  await writeFile(join(temporario, "components", "link-de-previa.tsx"), `import type { ComponentPropsWithRef } from "react";

const base = ${JSON.stringify(prefixo)};

type Valor = string | number | boolean;
type Destino = string | { pathname: string; query?: Record<string, Valor | Valor[] | undefined>; hash?: string };
type Props = Omit<ComponentPropsWithRef<"a">, "href"> & { href: Destino };

function formatar(destino: Destino) {
  if (typeof destino === "string") return destino;

  const parametros = new URLSearchParams();
  for (const [chave, valor] of Object.entries(destino.query ?? {})) {
    if (valor === undefined) continue;
    for (const item of Array.isArray(valor) ? valor : [valor]) parametros.append(chave, String(item));
  }
  const busca = parametros.size ? "?" + parametros.toString() : "";
  const fragmento = destino.hash ? "#" + destino.hash.replace(/^#/, "") : "";
  return destino.pathname + busca + fragmento;
}

export default function LinkDePrevia({ href, ...props }: Props) {
  const endereco = formatar(href);
  const caminho = endereco.split(/[?#]/, 1)[0];
  const interno = caminho.startsWith("/") && !caminho.startsWith("//") && caminho !== base && !caminho.startsWith(base + "/");
  const destino = interno ? base + (caminho === "/" ? endereco.slice(1) : endereco) : endereco;
  return <a {...props} href={destino} />;
}
`);
}

try {
  let resultado = temporario;
  if (id === "basico") {
    for (const arquivo of ["index.html", "css", "images", "js", "favicon", "fonts"]) {
      await cp(join(fonte, arquivo), join(temporario, arquivo), { recursive: true });
    }
    await editar("index.html", (texto) => texto
      .replace("<head>", `<head>\n<meta name="robots" content="noindex, follow">\n<base href="${prefixo}/">\n${estilo}`)
      .replace(/<title>.*?<\/title>/, `<title>Esqueleto ${nome} | CJBR Sites</title>`)
      .replace("<body>", `<body>\n${faixa}`)
      .replace(/href="#/g, `href="${prefixo}#`));
    await editar("js/main.js", (texto) => texto.replace("link.href = '#contato'", `link.href = '${prefixo}#contato'`));
  } else {
    for (const arquivo of ["app", "components", "config", "data", "lib", "public", "package.json", "tsconfig.json", "next-env.d.ts", "postcss.config.mjs"]) {
      await cp(join(fonte, arquivo), join(temporario, arquivo), { recursive: true });
    }
    await symlink(join(site, "node_modules"), join(temporario, "node_modules"), "dir");
    await writeFile(join(temporario, "next.config.mjs"), `export default {
      output: "export",
      basePath: "${prefixo}",
      images: { unoptimized: true },
      experimental: { useTypeScriptCli: false },
    };\n`);
    for (const pastaCodigo of ["app", "components", "config", "data"]) await adaptarCodigo(pastaCodigo);
    await escreverLinkDePrevia();
    await editar("app/layout.tsx", (texto) => texto
      .replace(/<body(?:\s+[^>]*)?>/, (body) => `${body}${faixa.replace('class=', 'className=')}`)
      .replace('<html lang="pt-BR">', `<html lang="pt-BR"><head><style>{${JSON.stringify(estilo.slice(7, -8))}}</style></head>`)
      .replace("...makeMetadata(),", `...makeMetadata(), title: "Esqueleto ${nome} | CJBR Sites", robots: { index: false, follow: true },`)
      .replace("= pageMetadata()", `= { ...pageMetadata(), title: "Esqueleto ${nome} | CJBR Sites", robots: { index: false, follow: true } }`));
    if (id === "profissional") {
      await editar("lib/metadata.ts", (texto) => texto.replace("robots: { index: true", "robots: { index: false"));
    }
    if (id === "premium") {
      for (const arquivo of ["app/api", "app/robots.ts", "app/sitemap.ts"]) {
        await rm(join(temporario, arquivo), { recursive: true, force: true });
      }
      await editar("components/sections/contact-form.tsx", (texto) => {
        const envio = /    setState\("loading"\);[\s\S]*?(?=\n  }\s*\n  return\b)/;
        if (!envio.test(texto)) throw new Error("Não foi possível isolar o envio do formulário Premium para a prévia.");
        const previa = texto
          .replace(envio, '    setMessage("Prévia do esqueleto. Nenhuma mensagem foi enviada.");\n    setState("success");\n    setErrors({});\n    form.reset();')
          .replace("Ao enviar, você concorda em receber uma resposta ao seu contato.", "Formulário de prévia. Nenhum dado será enviado.")
          .replace("Enviar mensagem <ArrowUpRight", "Testar formulário <ArrowUpRight");
        if (previa.includes('fetch("/api/contact"')) throw new Error("A prévia Premium ainda contém um envio real.");
        return previa;
      });
      await editar("app/[slug]/page.tsx", (texto) => texto
        .replace('href={`mailto:${siteConfig.contact.email}`}', 'href="#formulario-previa"')
        .replace('href={`https://wa.me/${siteConfig.contact.whatsapp}`}', 'href="#formulario-previa"')
        .replace('href="#formulario-previa" target="_blank" rel="noopener noreferrer"', 'href="#formulario-previa"')
        .replace("<ContactForm />", '<div id="formulario-previa"><ContactForm /></div>'));
      await editar("components/layout/footer.tsx", (texto) => texto
        .replace('href={`mailto:${siteConfig.contact.email}`}', `href="${prefixo}/contato#formulario-previa"`)
        .replace('href={`https://wa.me/${siteConfig.contact.whatsapp}`} target="_blank" rel="noopener noreferrer"', `href="${prefixo}/contato#formulario-previa"`));
      await editar("config/site.ts", (texto) => texto.replace("https://instagram.com/", "#").replace("https://linkedin.com/", "#"));
    }

    const ambiente = { ...process.env, NEXT_PUBLIC_SITE_URL: `https://www.cjbrsites.com${prefixo}`, NEXT_PUBLIC_CONTACT_ENDPOINT: "", NEXT_TELEMETRY_DISABLED: "1" };
    const tipos = spawnSync(process.execPath, [join(site, "node_modules", "typescript", "bin", "tsc"), "--noEmit"], {
      cwd: temporario,
      stdio: "inherit",
      env: ambiente,
    });
    if (tipos.status !== 0) throw tipos.error ?? new Error(`Falha na verificação de tipos de ${nome}`);

    const compilacao = spawnSync(process.execPath, [join(site, "node_modules", "next", "dist", "bin", "next"), "build", "--webpack"], {
      cwd: temporario,
      stdio: "inherit",
      env: ambiente,
    });
    if (compilacao.status !== 0) throw compilacao.error ?? new Error(`Falha ao exportar ${nome}`);
    resultado = join(temporario, "out");
  }

  const arquivos = await readdir(resultado);
  if (!arquivos.includes("index.html")) throw new Error(`Exportação de ${nome} sem página inicial`);
  await rm(publicacao, { recursive: true, force: true });
  await mkdir(publicacao, { recursive: true });
  await cp(resultado, publicacao, { recursive: true });
  console.log(`Exportado: ${nome} em ${publicacao}`);
} finally {
  await rm(temporario, { recursive: true, force: true });
}
