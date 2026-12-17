export const projetos = [
  {
    id: "casa-entre-folhas",
    nome: "Casa Entre Folhas",
    tipo: "Residencial",
    lugar: "Litoral sul da Bahia",
    foto: "casa.webp",
    alt: "Casa térrea de concreto e madeira aberta para uma piscina entre árvores tropicais",
    descricao: "Uma casa térrea que se abre ao jardim. A cobertura contínua protege a varanda do sol da tarde e conecta os espaços de convivência.",
    partido: "A implantação acompanha a vegetação. Entre a sala e a piscina, a varanda vira a passagem diária entre dentro e fora.",
    materiais: "Concreto aparente, madeira e pedra clara",
  },
  {
    id: "pavilhao-de-barro",
    nome: "Pavilhão de Barro",
    tipo: "Cultural",
    lugar: "Sul da Bahia",
    foto: "pavilhao.webp",
    alt: "Pavilhão de paredes em tom terracota ao redor de uma árvore tropical",
    descricao: "Um pavilhão para pequenas exposições, com um pátio que funciona como pausa entre as salas. A luz muda a cor das paredes ao longo do dia.",
    partido: "O percurso contorna a árvore central. Volumes de alturas distintas deixam entrar luz e ajudam a guiar a visita.",
    materiais: "Concreto pigmentado e piso em granilite",
  },
] as const;

export const verticePaginas = ["", "projetos", "estudio", "contato", ...projetos.map((projeto) => projeto.id)];
