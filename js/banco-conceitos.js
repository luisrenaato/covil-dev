// Objetivas de CONCEITO para Base e Faculdade, geradas a partir das
// definições autorais que já existem (definicoes-base.js +
// definicoes-faculdade-tce.js) e dos subtópicos de cada tópico.
//
// Nada de reconhecimento de índice ("qual item pertence a esta aula?"):
//   1ª questão — enunciado traz a DEFINIÇÃO + EXEMPLO de um conceito do
//      tópico (com o nome do conceito apagado do texto) e pergunta qual
//      conceito está descrito;
//   2ª questão — enunciado nomeia outro conceito do tópico e pede a
//      afirmação correta; as alternativas são as definições dele e de
//      conceitos vizinhos (nome apagado de cada definição, pra não
//      entregar por casamento de palavra).
// Os distratores são conceitos VIZINHOS: subtópicos com definição de
// outros tópicos do mesmo bloco, preferindo a mesma área e tópicos
// próximos na trilha — matéria distante seria óbvia demais. Gabarito
// comentado explica a certa e diz o que cada vizinho é. 4 alternativas,
// como nas objetivas atuais de Base/Faculdade.
//
// Integração (quem consome decide; este arquivo não é importado ainda):
//   import { objetivasConceitos } from "./banco-conceitos.js";
//   objetivasConceitos(topico, todosTopicos) // -> 2 questões no formato
//   // da atividade: { formato, tipo, enunciado, alternativas, correta,
//   //                  dica, gabarito, conceito }
// Passe todosTopicos (a lista completa de dados.js) para os distratores
// virem da mesma área/bloco; sem ele, o gerador cai para os outros
// conceitos do próprio tópico e, em último caso, para o banco de
// definições. Determinístico: mesmo tópico, mesmas questões e mesma
// ordem de alternativas em todo aparelho/recarregamento.
import { DEFINICOES_BASE } from "./definicoes-base.js";
import { DEFINICOES_FACULDADE_TCE } from "./definicoes-faculdade-tce.js";

// A fonte do próprio bloco manda; a outra só completa subtópico que
// porventura não tenha definição na fonte principal.
const DEFINICOES = {
  base: { ...DEFINICOES_FACULDADE_TCE, ...DEFINICOES_BASE },
  faculdade: { ...DEFINICOES_BASE, ...DEFINICOES_FACULDADE_TCE },
  tce: { ...DEFINICOES_BASE, ...DEFINICOES_FACULDADE_TCE },
};
const definicoesDe = (bloco) => DEFINICOES[bloco] ?? DEFINICOES.base;

const normalizar = (s) => String(s ?? "").toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const hashTexto = (texto) => {
  let h = 2166136261;
  for (const c of String(texto)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
// Embaralhamento determinístico por hash de cada item (mesma técnica de
// banco-tce.js): a posição da certa varia por questão e não muda entre
// aparelhos.
const embaralhar = (itens, semente) => [...itens]
  .sort((a, b) => hashTexto(`${semente}:${a}`) - hashTexto(`${semente}:${b}`));

// Mesma quebra de subtópicos de flashcards.js/atividade.js.
function subtopicosDe(topico) {
  return String(topico?.estudar ?? "").split(/[;\n]/)
    .flatMap((parte) => parte.split(/,(?![^()]*\))/))
    .map((x) => x.trim().replace(/\.$/, ""))
    .filter((x) => x.length >= 3 && x.length <= 110);
}

// Definições autorais seguem o molde "definição. Ex.: exemplo".
function partirDefinicao(texto) {
  const [definicao, ...resto] = String(texto ?? "").split(/\bEx\.:\s*/);
  return { definicao: definicao.trim(), exemplo: resto.join("Ex.: ").trim() };
}

const PARADAS = new Set(["com", "para", "por", "sem", "uma", "que", "uso",
  "dos", "das", "nos", "nas", "the", "and"]);
// Apaga o nome do conceito (rótulo inteiro e suas palavras fortes) do
// texto, pra questão cobrar o conteúdo e não o casamento de palavra.
function apagarRotulo(texto, rotulo) {
  let saida = String(texto ?? "");
  const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (rotulo.length >= 3)
    saida = saida.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escapar(rotulo)}(?![\\p{L}\\p{N}])`, "giu"), "___");
  const tokens = [...new Set(normalizar(rotulo).split(/[^a-z0-9]+/))]
    .filter((t) => t.length >= 3 && !PARADAS.has(t))
    .sort((a, b) => b.length - a.length);
  for (const token of tokens) {
    // Casa o token com ou sem acento nas vogais mais comuns do rótulo.
    const padrao = escapar(token).replace(/[aeiou]/g, (v) =>
      ({ a: "[aáàâã]", e: "[eéê]", i: "[ií]", o: "[oóôõ]", u: "[uú]" }[v]));
    saida = saida.replace(new RegExp(`(?<![\\p{L}\\p{N}])${padrao}(?![\\p{L}\\p{N}])`, "giu"), "___");
  }
  return saida.replace(/\s+/g, " ").trim();
}

function conceitoDe(rotulo, bloco) {
  const chave = String(rotulo ?? "").trim().toLowerCase();
  const texto = definicoesDe(bloco)[chave];
  if (!texto) return null;
  return { rotulo: String(rotulo).trim(), chave, ...partirDefinicao(texto) };
}

// Conceitos do próprio tópico que têm definição autoral.
function conceitosProprios(topico) {
  const vistos = new Set();
  return subtopicosDe(topico)
    .map((rotulo) => conceitoDe(rotulo, topico.bloco))
    .filter((c) => c && !vistos.has(c.chave) && vistos.add(c.chave));
}

const tokensDe = (s) => new Set(normalizar(s).split(/[^a-z0-9]+/)
  .filter((t) => t.length >= 4 && !PARADAS.has(t)));
// Rótulo contido no outro (ex.: "tipos" em "tipos primitivos") criaria
// segunda alternativa defensável: fica fora dos distratores.
function rotulosSeContem(a, b) {
  const ta = tokensDe(a), tb = tokensDe(b);
  if (!ta.size || !tb.size) return normalizar(a) === normalizar(b);
  const [menor, maior] = ta.size <= tb.size ? [ta, tb] : [tb, ta];
  return [...menor].every((t) => maior.has(t));
}
// Definição quase igual à do alvo (conceito sinônimo em outra área)
// também criaria segunda certa: fora pelo índice de Jaccard.
function definicoesParecidas(a, b) {
  const ta = tokensDe(a), tb = tokensDe(b);
  if (!ta.size || !tb.size) return false;
  const intersecao = [...ta].filter((t) => tb.has(t)).length;
  return intersecao / (ta.size + tb.size - intersecao) > 0.55;
}

// Pool de conceitos vizinhos: subtópicos definidos de OUTROS tópicos do
// mesmo bloco, pontuados por mesma área, proximidade na trilha e
// tamanho parecido com o alvo (rótulo ou definição, conforme a questão).
function vizinhos(topico, todosTopicos, alvo, proprios, medirPor, semente) {
  const iTopico = todosTopicos.findIndex((t) => t.id === topico.id);
  const chavesProprias = new Set(proprios.map((c) => c.chave));
  const tamanhoAlvo = medirPor === "definicao"
    ? alvo.definicao.length : alvo.rotulo.length;
  const candidatos = [];
  todosTopicos.forEach((t, i) => {
    if (t.id === topico.id || t.bloco !== topico.bloco) return;
    for (const rotulo of subtopicosDe(t)) {
      const c = conceitoDe(rotulo, topico.bloco);
      if (!c || chavesProprias.has(c.chave)) continue;
      if (rotulosSeContem(c.rotulo, alvo.rotulo)) continue;
      if (definicoesParecidas(c.definicao, alvo.definicao)) continue;
      const tamanho = medirPor === "definicao" ? c.definicao.length : c.rotulo.length;
      const pontos = (t.area === topico.area ? 100 : 0)
        - Math.abs(i - iTopico) * 2
        - Math.abs(tamanho - tamanhoAlvo) / 4
        + (hashTexto(`${semente}:${c.chave}`) % 13);
      candidatos.push({ ...c, origem: t.titulo, area: t.area, pontos });
    }
  });
  const vistos = new Set();
  return candidatos
    .sort((a, b) => b.pontos - a.pontos)
    .filter((c) => !vistos.has(c.chave) && vistos.add(c.chave));
}

// Sem todosTopicos (ou pool curto), completa com os outros conceitos do
// próprio tópico e depois com o banco de definições inteiro.
function completarPool(pool, topico, alvo, proprios, quantidade) {
  if (pool.length >= quantidade) return pool;
  const usados = new Set([alvo.chave, ...pool.map((c) => c.chave)]);
  const extras = [
    ...proprios.filter((c) => c.chave !== alvo.chave),
    ...Object.keys(definicoesDe(topico.bloco))
      .map((chave) => conceitoDe(chave, topico.bloco)),
  ].filter((c) => c && !usados.has(c.chave)
    && !rotulosSeContem(c.rotulo, alvo.rotulo)
    && !definicoesParecidas(c.definicao, alvo.definicao)
    && usados.add(c.chave));
  return [...pool, ...extras];
}

const resumir = (texto, limite = 150) =>
  texto.length <= limite ? texto : `${texto.slice(0, limite - 1).trim()}…`;

function gabaritoComentado(alvo, distratores) {
  const exemplo = alvo.exemplo ? ` Exemplo: ${alvo.exemplo}` : "";
  const vizinhosTxt = distratores
    .map((d) => `“${d.rotulo}” é outra coisa: ${resumir(d.definicao)}`)
    .join(" ");
  return `É “${alvo.rotulo}”: ${alvo.definicao}${exemplo} ${vizinhosTxt}`;
}

// Escolhe `quantidade` distratores utilizáveis: alternativas únicas
// (rótulo na 1ª questão, definição apagada na 2ª) e diferentes da certa.
function escolherDistratores(pool, alvo, medirPor, quantidade) {
  const escolhidos = [];
  const textos = new Set([normalizar(medirPor === "definicao"
    ? apagarRotulo(alvo.definicao, alvo.rotulo) : alvo.rotulo)]);
  for (const c of pool) {
    if (escolhidos.length >= quantidade) break;
    const texto = medirPor === "definicao"
      ? apagarRotulo(c.definicao, c.rotulo) : c.rotulo;
    if (!texto || textos.has(normalizar(texto))) continue;
    textos.add(normalizar(texto));
    escolhidos.push({ ...c, textoAlternativa: texto });
  }
  return escolhidos;
}

function questaoDescricao(topico, alvo, distratores) {
  const definicao = apagarRotulo(alvo.definicao, alvo.rotulo);
  const exemplo = alvo.exemplo ? apagarRotulo(alvo.exemplo, alvo.rotulo) : "";
  return {
    formato: "objetiva",
    tipo: "Objetiva de conceito · definição e exemplo",
    enunciado: `Considere a descrição a seguir:\n“${definicao}”`
      + (exemplo ? `\nExemplo: ${exemplo}` : "")
      + "\nQual conceito está descrito?",
    alternativas: embaralhar(
      [alvo.rotulo, ...distratores.map((d) => d.rotulo)],
      `${topico.id}-conceito-descricao-${alvo.chave}`),
    correta: alvo.rotulo,
    dica: "Procura a palavra-chave da definição e elimina os conceitos "
      + "vizinhos: cada um deles cuida de outra parte do mesmo assunto.",
    gabarito: gabaritoComentado(alvo, distratores),
    conceito: alvo.rotulo,
  };
}

function questaoAfirmacao(topico, alvo, distratores) {
  const certa = apagarRotulo(alvo.definicao, alvo.rotulo);
  return {
    formato: "objetiva",
    tipo: "Objetiva de conceito · definição e aplicação",
    enunciado: `Sobre “${alvo.rotulo}”, qual afirmação está correta?`,
    alternativas: embaralhar(
      [certa, ...distratores.map((d) => d.textoAlternativa)],
      `${topico.id}-conceito-afirmacao-${alvo.chave}`),
    correta: certa,
    dica: "As erradas são definições verdadeiras, mas de conceitos "
      + "vizinhos: confere qual delas descreve este conceito, e não o do lado.",
    gabarito: gabaritoComentado(alvo, distratores),
    conceito: alvo.rotulo,
  };
}

// Gera as objetivas de conceito do tópico (2 por padrão: uma de
// descrição→conceito e uma de conceito→afirmação, sobre conceitos
// diferentes do tópico). Devolve [] se o tópico não tiver nenhum
// subtópico com definição autoral.
export function objetivasConceitos(topico, todosTopicos = [], quantidade = 2) {
  const proprios = conceitosProprios(topico);
  if (!proprios.length || quantidade < 1) return [];
  // Alvos variam por tópico (não é sempre o 1º subtópico: viraria macete).
  const alvos = embaralhar(proprios.map((c) => c.chave), `${topico.id}-alvos`)
    .map((chave) => proprios.find((c) => c.chave === chave));
  const questoes = [];
  for (let i = 0; i < quantidade; i++) {
    const alvo = alvos[i % alvos.length];
    const medirPor = i % 2 === 0 ? "rotulo" : "definicao";
    const pool = completarPool(
      vizinhos(topico, todosTopicos, alvo, proprios, medirPor,
        `${topico.id}-vizinhos-${i}`),
      topico, alvo, proprios, 3);
    const distratores = escolherDistratores(pool, alvo, medirPor, 3);
    if (distratores.length < 3) continue;
    questoes.push(i % 2 === 0
      ? questaoDescricao(topico, alvo, distratores)
      : questaoAfirmacao(topico, alvo, distratores));
  }
  return questoes;
}

// Aliases com os nomes que a integração pode preferir.
export const gerarObjetivasConceitos = objetivasConceitos;
export const objetivasDeConceitos = objetivasConceitos;
