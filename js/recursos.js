// Recursos com rótulo honesto (módulo puro: sem DOM, sem fetch).
//
// Problema que isto resolve: no catálogo (data/*.json), a coluna nem
// sempre diz o que o link É. Exemplos reais encontrados na auditoria
// (docs/auditoria-links.md): a coluna "Vídeo" do TCE-GO às vezes guarda o
// PDF do edital; "material" e "doc" repetem o mesmo link na maioria dos
// tópicos da Base; playlists de curso inteiro e páginas iniciais aparecem
// como se fossem a aula daquele tópico. Aqui o rótulo vem do link, não da
// coluna, duplicado aparece uma vez só, e recurso genérico é chamado de
// genérico.
//
// RECURSOS_COMPLEMENTARES_POR_AREA só usa URLs que JÁ existem em
// data/*.json (nenhuma URL nova inventada): são as fontes oficiais/de
// referência que o próprio catálogo já cita, reorganizadas por área com
// o aviso honesto de que são gerais da área, não a aula do tópico.
// Áreas sem fonte oficial no catálogo (ex.: Terminal e Linux) dizem isso
// em vez de fingir uma documentação que não está lá.

import { recursosEspecificosDoTopico } from "./recursos-especificos.js";

// Recursos específicos do tópico (verificados, por assunto da aula),
// antes dos complementares gerais da área e sem repetir link.
function recursosEspecificos(topico, porLink) {
  return recursosEspecificosDoTopico(topico?.id)
    .filter((r) => r?.url && !porLink.has(normalizarHttps(r.url) ?? r.url))
    .map((r) => ({
      texto: r.titulo, link: r.url, colunas: ["especifico"],
      duplicadoEntreColunas: false, complementar: false, especifico: true,
      rotulo: `Específico desta aula · ${r.tipo ?? "fonte reconhecida"}`,
      generico: false, motivoGenerico: "", avisos: r.nota ? [r.nota] : [],
      linkSeguro: normalizarHttps(r.url) ?? r.url,
    }));
}

const HOSTS_DOC_OFICIAL = [
  "docs.python.org", "docs.oracle.com", "developer.mozilla.org",
  "www.typescriptlang.org", "typescriptlang.org", "git-scm.com",
  "docs.github.com", "nodejs.org", "www.w3.org", "kubernetes.io",
  "react.dev", "modelcontextprotocol.io", "scrumguides.org",
  "top10.owasp.org", "www.gov.br", "gov.br", "planalto.gov.br",
  "constituicao.stf.jus.br", "portaldalegislacao.presidencia.gov.br",
];
const SUFIXOS_FONTE_OFICIAL = [".gov.br", ".jus.br", ".leg.br"];

const HOSTS_MATERIAL = [
  "penseallen.github.io", "eloquentjavascript.net", "opendatastructures.org",
  "cs50.harvard.edu", "javascript.info", "www.sqlbolt.com", "sqlbolt.com",
  "pt.khanacademy.org", "automatetheboringstuff.com",
  "research.cs.wisc.edu", "www.nngroup.com", "github.com",
];

const HOSTS_CURSO_CADASTRO = ["cursa.app", "cursa.com.br", "www.dio.me", "www.ev.org.br", "www.freecodecamp.org"];

// Hosts em que trocar http por https é seguro (servem https com certeza).
// Fora desta lista, não normalizamos: pode ser site só-http ou outro serviço.
const HOSTS_HTTPS_SEGURO = new Set([
  "youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be",
  "github.com", "developer.mozilla.org", "docs.python.org",
  "docs.oracle.com", "git-scm.com", "www.typescriptlang.org",
  "eloquentjavascript.net", "javascript.info", "cs50.harvard.edu",
  "opendatastructures.org", "pt.khanacademy.org", "www.sqlbolt.com",
  "nodejs.org", "www.w3.org", "www.gov.br",
]);

function analisarUrl(link) {
  try {
    return new URL(String(link ?? "").trim());
  } catch {
    return null;
  }
}

/**
 * Sugestão http->https apenas quando é seguro (host conhecido com https).
 * Retorna a URL https, ou null se não deve mexer. Não altera dado nenhum:
 * quem chama decide (o relatório de auditoria só sugere).
 */
export function normalizarHttps(link) {
  const url = analisarUrl(link);
  if (!url || url.protocol !== "http:") return null;
  if (!HOSTS_HTTPS_SEGURO.has(url.hostname)) return null;
  url.protocol = "https:";
  return url.toString();
}

function ehGenerico(url, texto) {
  const caminho = url.pathname.replace(/\/+$/, "");
  if (caminho === "" ) return "página inicial do site/curso, não a aula deste tópico";
  if (/youtube\.com$/.test(url.hostname) && url.pathname === "/playlist") {
    return "playlist do curso inteiro: ache a aula do tópico dentro dela";
  }
  if (/youtube\.com$/.test(url.hostname) && /^\/(c|channel|user|@)/.test(url.pathname)) {
    return "página do canal, não uma aula específica";
  }
  if (/youtube\.com$/.test(url.hostname) && !url.searchParams.get("v") && !url.searchParams.get("list")) {
    return "página do canal, não uma aula específica";
  }
  if (/\/(index\.html?|handbook|tutorial|learn|download)$/i.test(caminho)) {
    return "índice/início da documentação ou do livro, não o capítulo deste tópico";
  }
  if (/sqlbolt\.com$/.test(url.hostname)) {
    return "lição fixa do SQLBolt reaproveitada em vários tópicos: nem sempre é a lição deste assunto";
  }
  if (/cs50\.harvard\.edu$/.test(url.hostname)) {
    return "página do curso CS50 inteiro, não a aula deste tópico";
  }
  if (/opendatastructures\.org$/.test(url.hostname)) {
    return "página do livro Open Data Structures inteiro, não o capítulo deste tópico";
  }
  if (/oracle\.com$/.test(url.hostname) && /tutorial\/(java\/)?index\.html$/.test(url.pathname)) {
    return "índice dos tutoriais Java da Oracle, não a página deste tópico";
  }
  if (/khanacademy\.org$/.test(url.hostname) && /prob-comb/.test(url.pathname)) {
    return "unidade de probabilidade/combinatória da Khan reaproveitada em vários tópicos";
  }
  if (/mdn|developer\.mozilla\.org/.test(url.hostname) && /Object_basics/.test(url.pathname)) {
    return "página de objetos em JS da MDN reaproveitada nos tópicos de HTTP/APIs";
  }
  void texto;
  return null;
}

/**
 * Classifica um recurso pelo que o link é.
 * celula: {texto, link} ou a string do link. coluna: "video"|"material"|"doc"|outra.
 * Retorna {tipo, rotulo, oficial, generico, motivoGenerico, avisos, linkSeguro}.
 * tipo: "video" | "material" | "doc" | "edital" | "curso" | "exemplo" | "desconhecido".
 */
export function classificarRecurso(celula, coluna = "") {
  const link = typeof celula === "string" ? celula : (celula?.link ?? "");
  const texto = typeof celula === "string" ? "" : (celula?.texto ?? "");
  const url = analisarUrl(link);
  const avisos = [];
  if (!url) {
    return { tipo: "desconhecido", rotulo: "Link inválido ou vazio", oficial: false, generico: false, motivoGenerico: null, avisos: ["URL não pôde ser interpretada."], linkSeguro: null };
  }
  const host = url.hostname.toLowerCase();
  if (url.protocol === "http:") {
    const seguro = normalizarHttps(link);
    avisos.push(seguro
      ? `Link http (inseguro): a versão https existe e é a que deve ser usada (${seguro}).`
      : "Link http (inseguro) e sem confirmação de versão https: verificar antes de usar.");
  }
  if (/[?&](utm_|source=|gclid|fbclid)/.test(url.search)) {
    avisos.push("URL com parâmetro de rastreamento/campanha: dá para limpar sem mudar o destino.");
  }
  if (/(^|\.)exemplo\.com$|(^|\.)example\.(com|org|net)$|localhost/.test(host)) {
    return { tipo: "exemplo", rotulo: "Exemplo fictício (não é site real)", oficial: false, generico: false, motivoGenerico: null, avisos: [...avisos, "Domínio de exemplo usado em exercício: não tentar abrir."], linkSeguro: null };
  }

  let tipo, rotulo, oficial = false;
  if (host === "youtu.be" || host.endsWith("youtube.com")) {
    tipo = "video"; rotulo = "Vídeo-aula (YouTube)";
  } else if (host === "www.concursosfcc.com.br" || /edital/i.test(texto)) {
    tipo = "edital"; rotulo = "Edital / página oficial do concurso (não é aula)"; oficial = true;
  } else if (HOSTS_DOC_OFICIAL.includes(host) || SUFIXOS_FONTE_OFICIAL.some((s) => host.endsWith(s))) {
    tipo = "doc"; rotulo = "Documentação / fonte oficial"; oficial = true;
  } else if (HOSTS_CURSO_CADASTRO.includes(host)) {
    tipo = "curso"; rotulo = "Curso gratuito (pode pedir cadastro)";
  } else if (HOSTS_MATERIAL.includes(host)) {
    tipo = "material"; rotulo = "Livro / material gratuito";
  } else if (/\.pdf($|\?)/i.test(url.pathname + url.search)) {
    tipo = "material"; rotulo = "Material em PDF";
  } else {
    tipo = "desconhecido"; rotulo = "Recurso externo (conferir a fonte)";
  }

  const motivoGenerico = ehGenerico(url, texto);
  if (motivoGenerico) avisos.push(`Genérico: ${motivoGenerico}.`);
  if (coluna === "video" && tipo !== "video") {
    avisos.push(`Está na coluna de vídeo, mas é ${rotulo.toLowerCase()}: o rótulo honesto é o deste campo, não o da coluna.`);
  }
  if (coluna === "doc" && tipo === "video") {
    avisos.push("Está na coluna de documentação, mas é vídeo-aula.");
  }
  if (coluna === "material" && tipo === "edital") {
    avisos.push("Está na coluna de material, mas é o edital: serve para conferir o conteúdo cobrado, não para estudar o tópico.");
  }

  return {
    tipo,
    rotulo,
    oficial,
    generico: Boolean(motivoGenerico),
    motivoGenerico,
    avisos,
    linkSeguro: url.protocol === "https:" ? link : normalizarHttps(link),
  };
}

/** Só o rótulo honesto (atalho para a UI). */
export function rotuloHonesto(celula, coluna = "") {
  return classificarRecurso(celula, coluna).rotulo;
}

/**
 * Complementares por área. TODAS as URLs já existem em data/*.json;
 * "geral: true" avisa que é referência da área inteira, não a aula do
 * tópico. Onde o catálogo não tem fonte oficial, lacuna diz isso.
 */
export const RECURSOS_COMPLEMENTARES_POR_AREA = {
  "Lógica e Algoritmos": [
    { texto: "Pense em Python — livro aberto completo (pt-BR)", link: "https://penseallen.github.io/PensePython2e/", porque: "Capítulos de lógica com exercícios; o catálogo já linka capítulo a capítulo." },
    { texto: "CS50 — Harvard (curso inteiro, EN)", link: "https://cs50.harvard.edu/x/2025/", porque: "Referência geral de fundamentos; é o curso todo, não uma aula só." },
  ],
  "Estruturas de Dados": [
    { texto: "Open Data Structures — Pat Morin (livro aberto, EN)", link: "https://opendatastructures.org/", porque: "O livro da disciplina; procure o capítulo da estrutura estudada." },
    { texto: "CS50 — Harvard (curso inteiro, EN)", link: "https://cs50.harvard.edu/x/2025/", porque: "Semanas de estruturas de dados do curso; página geral do curso." },
  ],
  "POO (Orientação a Objetos)": [
    { texto: "Pense em Python — Cap. 15: Classes e objetos", link: "https://penseallen.github.io/PensePython2e/15-classes-objetos.html", porque: "POO explicada com exemplos pequenos, em português." },
    { texto: "The Java Tutorials — Oracle (oficial, EN)", link: "https://docs.oracle.com/javase/tutorial/index.html", porque: "Trilha oficial de POO em Java; é o índice, entre na seção de classes/objetos." },
  ],
  Python: [
    { texto: "Tutorial oficial do Python (pt-BR)", link: "https://docs.python.org/pt-br/3.12/tutorial/index.html", porque: "Documentação oficial traduzida; índice do tutorial, não um tópico só." },
    { texto: "Pense em Python — livro aberto completo (pt-BR)", link: "https://penseallen.github.io/PensePython2e/", porque: "Livro inteiro com exercícios, capítulo por assunto." },
  ],
  Java: [
    { texto: "The Java Tutorials — Oracle (oficial, EN)", link: "https://docs.oracle.com/javase/tutorial/java/index.html", porque: "Documentação oficial da linguagem; página geral da trilha Java." },
  ],
  JavaScript: [
    { texto: "MDN — Aprendendo desenvolvimento web (pt-BR)", link: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development", porque: "Trilha oficial da Mozilla; índice geral, entre no módulo de JavaScript." },
    { texto: "Eloquent JavaScript — Cap. 1: Values, Types, and Operators (EN)", link: "https://eloquentjavascript.net/01_values.html", porque: "Livro com exercícios interativos; o catálogo linka capítulo a capítulo, este é o primeiro." },
    { texto: "JavaScript.info — tutorial completo (EN)", link: "https://javascript.info/", porque: "Tutorial do zero ao avançado com tarefas; página inicial do tutorial." },
  ],
  TypeScript: [
    { texto: "TypeScript Handbook — Microsoft (oficial, EN)", link: "https://www.typescriptlang.org/docs/handbook/", porque: "Manual oficial; é o índice do handbook, escolha o capítulo do tópico." },
  ],
  "Git e Versionamento": [
    { texto: "Pro Git (pt-BR) — Primeiros Passos: O que é Git?", link: "https://git-scm.com/book/pt-br/v2/Primeiros-Passos-O-que-%C3%A9-Git%3F", porque: "O livro oficial do Git traduzido; o catálogo linka seção a seção, esta é a de abertura." },
  ],
  "Terminal e Linux": [
    { texto: "CS50 — Harvard (curso inteiro, EN)", link: "https://cs50.harvard.edu/x/2025/", porque: "É o que o catálogo oferece para terminal: o curso geral. Lacuna honesta: não há documentação oficial de Linux/shell no catálogo." },
  ],
  "SQL e Banco de Dados": [
    { texto: "SQLBolt — tutorial interativo (EN)", link: "https://www.sqlbolt.com/lesson/select_queries_with_aggregates", porque: "Prática de SQL no navegador. Lacuna honesta: o catálogo repete esta mesma lição (agregação) em todos os tópicos de SQL e não traz documentação oficial de um SGBD." },
  ],
  "HTTP e APIs": [
    { texto: "MDN — Aprendendo desenvolvimento web (pt-BR)", link: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development", porque: "Referência oficial da web; índice geral. Lacuna honesta: nos tópicos de HTTP o catálogo repete uma página de objetos em JS da MDN, que não é a página de HTTP." },
  ],
  "Testes e Depuração": [
    { texto: "Pense em Python — Apêndice A: Depuração (pt-BR)", link: "https://penseallen.github.io/PensePython2e/A-depuracao.html", porque: "Método de depuração passo a passo. Lacuna honesta: não há documentação oficial de framework de testes no catálogo." },
  ],
  "Boas Práticas": [
    { texto: "You Don't Know JS Yet — Kyle Simpson (grátis no GitHub, EN)", link: "https://github.com/getify/You-Dont-Know-JS", porque: "Profundidade em JavaScript; é a série inteira, não um capítulo de boas práticas." },
    { texto: "CS50 — Harvard (curso inteiro, EN)", link: "https://cs50.harvard.edu/x/2025/", porque: "Referência geral; página do curso todo." },
  ],
};

export function recursosComplementaresDaArea(area) {
  return (RECURSOS_COMPLEMENTARES_POR_AREA[area] ?? []).map((r) => ({
    ...r,
    complementar: true,
    geral: true,
    ...classificarRecurso(r, "material"),
  }));
}

/**
 * Recursos de um tópico prontos para exibir: deduplicados (material=doc
 * aparece uma vez, dizendo em quais colunas estava), com rótulo honesto,
 * avisos e, se pedido, os complementares da área que ainda não estão lá.
 */
export function recursosDoTopico(topico, opcoes = {}) {
  const { complementares = true } = opcoes;
  const colunas = [["video", topico?.video], ["material", topico?.material], ["doc", topico?.doc]];
  const porLink = new Map();
  for (const [coluna, celula] of colunas) {
    if (!celula?.link) continue;
    const chave = normalizarHttps(celula.link) ?? celula.link;
    if (porLink.has(chave)) {
      const existente = porLink.get(chave);
      existente.colunas.push(coluna);
      existente.duplicadoEntreColunas = true;
      existente.avisos.push(`Mesmo link repetido nas colunas ${existente.colunas.join(" e ")}: é um recurso só, não dois.`);
      continue;
    }
    porLink.set(chave, {
      texto: celula.texto ?? "",
      link: celula.link,
      colunas: [coluna],
      duplicadoEntreColunas: false,
      complementar: false,
      ...classificarRecurso(celula, coluna),
    });
  }
  const recursos = [...porLink.values(), ...recursosEspecificos(topico, porLink)];
  if (complementares) {
    for (const comp of recursosComplementaresDaArea(topico?.area)) {
      const chave = normalizarHttps(comp.link) ?? comp.link;
      if (!porLink.has(chave)) recursos.push(comp);
    }
  }
  return recursos;
}
