// Simulado TCE-GO (Técnico de Controle Externo · TI · FCC) — módulo PURO.
//
// Sem DOM, sem localStorage, sem rede: só funções que recebem dados e
// devolvem dados novos (nada é mutado). Quem integra (Prática/app.js)
// guarda o resultado em estado.simulados / estado.bancoErros /
// estado.discursivas e salva com salvarEstado(). Semente, "hoje" e
// "agora" são injetáveis em tudo, então o módulo é testável no Node.
//
// Estrutura da prova objetiva (edital, conforme data/tce-go-2026.json):
// 70 questões = 25 de Conhecimentos Gerais (peso 1) + 45 de
// Conhecimentos Específicos de TI (peso 2) = 115 pontos, mais a
// discursiva (estudo de caso), treinada à parte neste módulo.
//
// Banco de questões: usa os bancos AUTORAIS existentes —
// js/banco-tce.js (2 questões por tópico) + js/banco-tce-extra.js
// (+3 por tópico), padrão FCC, não é prova real. Somados e
// deduplicados, dão 45 de Gerais (tce-1..9) e 120 de Específicos
// (tce-10..33): o simulado fecha as 70 questões e os 115 pontos.
// tce-34 é o tópico da discursiva e NÃO entra na objetiva. Se um dia
// o banco encolher (ou quem integra passar um banco menor), o módulo
// nunca inventa questão nem completa um bloco com o outro para fingir
// 70: monta o máximo que respeita a estrutura e expõe o que falta em
// `metadados` (completo, faltam, avisos) para a UI mostrar a verdade.
// Quem integra pode trocar os bancos com `banco` / `bancoExtra`
// (ex.: bancoExtra: [] volta ao banco principal sozinho, 63 questões).
//
// Integração sugerida na Prática (app.js):
//   import { montarSimulado, corrigirSimulado, atualizarBancoErros,
//     cronogramaRegressivo, montarTreinoDiscursivo, avaliarDiscursiva }
//     from "./simulado-tce.js?v=...";
//   const sim = montarSimulado({ semente: Date.now() }); // + bancoExtra se houver
//   // ... UI cronometra com sim.cronometro e coleta respostas ...
//   const resultado = corrigirSimulado(sim, respostas);
//   estado.simulados.push({ id: sim.id, semente: sim.semente, ...resultado });
//   estado.bancoErros = atualizarBancoErros(estado.bancoErros, resultado,
//     { agora: Date.now() });
//   salvarEstado(estado);

import { BANCO_TCE } from "./banco-tce.js";
import { BANCO_TCE_EXTRA } from "./banco-tce-extra.js";
import { BANCO_TCE_EXTRA2 } from "./banco-tce-extra2.js";

/** Data da prova objetiva + discursiva do TCE-GO (ISO, domingo). */
export const DATA_PROVA_TCE_GO = "2027-01-17";

/** Estrutura oficial da objetiva: quantidades, pesos e pontos. */
export const ESTRUTURA_PROVA_TCE = Object.freeze({
  totalQuestoes: 70,
  pontosMaximos: 115,
  gerais: Object.freeze({ questoes: 25, peso: 1, pontos: 25 }),
  especificos: Object.freeze({ questoes: 45, peso: 2, pontos: 90 }),
  discursiva: Object.freeze({ questoes: 1, tipo: "estudo de caso" }),
});

// Disciplinas do edital com as questões de cada uma na prova e os
// tópicos do mapa (data/tce-go-2026.json) que pertencem a ela. É daqui
// que saem bloco, peso e área de cada questão do banco (pelo tópico).
export const AREAS_TCE = Object.freeze([
  { area: "Língua Portuguesa", bloco: "gerais", peso: 1, questoesNaProva: 10,
    topicos: [["tce-1", "Interpretação e redação oficial"],
              ["tce-2", "Ortografia, crase e pontuação"],
              ["tce-3", "Morfossintaxe e reescrita"]] },
  { area: "Matemática e Raciocínio Lógico", bloco: "gerais", peso: 1, questoesNaProva: 10,
    topicos: [["tce-4", "Números, frações e divisibilidade"],
              ["tce-5", "Razões, proporções e porcentagem"],
              ["tce-6", "Raciocínio lógico"]] },
  { area: "Legislação Institucional", bloco: "gerais", peso: 1, questoesNaProva: 5,
    topicos: [["tce-7", "CF/88 e Constituição de Goiás"],
              ["tce-8", "Lei Orgânica e Regimento Interno do TCE-GO"],
              ["tce-9", "Plano de Cargos, Regime Jurídico e Ética"]] },
  { area: "Engenharia de Software", bloco: "especificos", peso: 2, questoesNaProva: 4,
    topicos: [["tce-10", "Ciclo de vida, ágil e requisitos"],
              ["tce-11", "Arquitetura, UML, padrões e testes"]] },
  { area: "Desenvolvimento de Sistemas", bloco: "especificos", peso: 2, questoesNaProva: 5,
    topicos: [["tce-12", "Algoritmos, ED, POO e linguagens"],
              ["tce-13", "APIs e integração"],
              ["tce-14", "Web front-end e Git"]] },
  { area: "ES com IA e Sistemas Agentivos", bloco: "especificos", peso: 2, questoesNaProva: 4,
    topicos: [["tce-15", "LLMs, contexto e ciclo agentivo"],
              ["tce-16", "RAG, MCP, skills e segurança com IA"]] },
  { area: "DevOps e Engenharia de Entrega", bloco: "especificos", peso: 2, questoesNaProva: 4,
    topicos: [["tce-17", "CI/CD, pipelines e IaC"],
              ["tce-18", "Git avançado, Docker e Kubernetes"]] },
  { area: "Banco de Dados", bloco: "especificos", peso: 2, questoesNaProva: 4,
    topicos: [["tce-19", "Modelagem, SQL e transações"],
              ["tce-20", "NoSQL, vetores e alta disponibilidade"]] },
  { area: "IA, Ciência de Dados e Automação", bloco: "especificos", peso: 2, questoesNaProva: 5,
    topicos: [["tce-21", "Machine learning e redes neurais"],
              ["tce-22", "Prompts, RAG, automação e dados"],
              ["tce-23", "Ética, governança de IA e LGPD"]] },
  { area: "Segurança da Informação", bloco: "especificos", peso: 2, questoesNaProva: 4,
    topicos: [["tce-24", "Fundamentos, IAM e criptografia"],
              ["tce-25", "OWASP, DevSecOps e defesa"]] },
  { area: "SO, Redes e Nuvem", bloco: "especificos", peso: 2, questoesNaProva: 5,
    topicos: [["tce-26", "Sistemas operacionais e administração"],
              ["tce-27", "Redes: TCP/IP e protocolos"],
              ["tce-28", "Computação em nuvem"]] },
  { area: "Governança de TI", bloco: "especificos", peso: 2, questoesNaProva: 4,
    topicos: [["tce-29", "COBIT 2019, ITIL v4 e ISO 38500"],
              ["tce-30", "Projetos e contratações de TIC"]] },
  { area: "Legislação Aplicada à TI", bloco: "especificos", peso: 2, questoesNaProva: 4,
    topicos: [["tce-31", "LGPD e Marco Civil aplicados"],
              ["tce-32", "Normativos de TI do TCE-GO"]] },
  { area: "Língua Inglesa — Leitura Técnica", bloco: "especificos", peso: 2, questoesNaProva: 2,
    topicos: [["tce-33", "Leitura técnica em inglês"]] },
]);

/** Mapa topicoId -> { topico, area, bloco, peso } (tce-34 = discursiva). */
export const TOPICOS_TCE = Object.freeze(Object.fromEntries([
  ...AREAS_TCE.flatMap((a) => a.topicos.map(([id, nome]) => [id, Object.freeze({
    topico: nome, area: a.area, bloco: a.bloco, peso: a.peso,
  })])),
  ["tce-34", Object.freeze({
    topico: "Estudo de caso de conhecimentos específicos",
    area: "Discursiva · Estudo de caso", bloco: "discursiva", peso: 0,
  })],
]));

/**
 * Classifica um tópico do mapa TCE.
 * @param {string} topicoId ex.: "tce-19"
 * @returns {{topico:string, area:string, bloco:string, peso:number}|null}
 */
export function classificarTopico(topicoId) {
  return TOPICOS_TCE[topicoId] ?? null;
}

/* ---------------- semente, hash e embaralhamento ---------------- */

/** Hash FNV-1a de um texto -> inteiro sem sinal (estável entre aparelhos). */
export function hashTexto(texto) {
  let h = 2166136261;
  for (const c of String(texto)) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Gerador pseudoaleatório determinístico (mulberry32) a partir de uma
 * semente qualquer (número ou texto). Mesma semente, mesma sequência:
 * é o que permite refazer o mesmo simulado e testar sem sorte.
 * @returns {() => number} função que devolve números em [0, 1)
 */
export function criarRng(semente = "covil-tce") {
  let estado = hashTexto(semente) || 1;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Embaralha uma cópia da lista (Fisher-Yates). Aceita um rng de
 * criarRng() ou uma semente. A lista original nunca é alterada.
 */
export function embaralhar(lista, sementeOuRng = "covil-tce") {
  const rng = typeof sementeOuRng === "function" ? sementeOuRng : criarRng(sementeOuRng);
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/* ---------------- banco: normalização e resumo ---------------- */

const textoLimpo = (v) => (typeof v === "string" ? v.trim() : "");

/**
 * Normaliza uma questão bruta do banco autoral para o formato do
 * simulado. Aceita o formato de banco-tce.js ({topico, enunciado,
 * alternativas, correta, gabarito, dica}) e variações com id/bloco/
 * area/peso próprios (banco extra). Devolve null se a questão não
 * serve para a objetiva (sem enunciado, menos de 2 alternativas,
 * correta fora das alternativas ou tópico fora do mapa sem bloco
 * declarado) — quem chama conta as descartadas, nada some em silêncio.
 */
export function normalizarQuestao(bruta, { fonte = "banco-tce", indice = 0 } = {}) {
  if (!bruta || typeof bruta !== "object") return null;
  const enunciado = textoLimpo(bruta.enunciado);
  const alternativas = Array.isArray(bruta.alternativas)
    ? bruta.alternativas.map(textoLimpo).filter(Boolean) : [];
  const correta = textoLimpo(bruta.correta);
  if (!enunciado || alternativas.length < 2 || !alternativas.includes(correta)) return null;

  const topicoId = textoLimpo(bruta.topicoId ?? bruta.topico);
  const doMapa = classificarTopico(topicoId);
  // tce-34 é discursiva: questão objetiva dele não entra na prova objetiva.
  if (doMapa?.bloco === "discursiva") return null;
  const bloco = doMapa?.bloco
    ?? (["gerais", "especificos"].includes(bruta.bloco) ? bruta.bloco : null);
  if (!bloco) return null;

  return {
    id: textoLimpo(bruta.id) || `${topicoId || bloco}:${hashTexto(enunciado).toString(36)}`,
    topicoId: topicoId || null,
    topico: doMapa?.topico ?? textoLimpo(bruta.topicoNome) ?? topicoId,
    area: doMapa?.area ?? (textoLimpo(bruta.area) || "Sem área"),
    bloco,
    peso: doMapa?.peso ?? (Number(bruta.peso) > 0 ? Number(bruta.peso)
      : ESTRUTURA_PROVA_TCE[bloco].peso),
    enunciado,
    alternativas,
    correta,
    gabarito: textoLimpo(bruta.gabarito),
    dica: textoLimpo(bruta.dica),
    fonte: textoLimpo(bruta.fonte) || fonte,
    indiceNoBanco: indice,
  };
}

/**
 * Junta banco principal + banco extra, normaliza e deduplica por id
 * e por enunciado. Sem argumentos usa os bancos autorais existentes
 * (BANCO_TCE + BANCO_TCE_EXTRA + BANCO_TCE_EXTRA2). Passe `bancoExtra: []`
 * e `bancoExtra2: []` para o banco principal sozinho, ou `banco: []` para usar só os extras.
 * @returns {{questoes:object[], descartadas:number, duplicadas:number, fontes:object}}
 */
export function normalizarBanco({ banco = BANCO_TCE, bancoExtra = BANCO_TCE_EXTRA, bancoExtra2 = BANCO_TCE_EXTRA2 } = {}) {
  const fontes = {};
  const vistas = new Set();
  const questoes = [];
  let descartadas = 0;
  let duplicadas = 0;
  const absorver = (lista, fonte) => {
    (Array.isArray(lista) ? lista : []).forEach((bruta, i) => {
      const q = normalizarQuestao(bruta, { fonte, indice: i });
      if (!q) { descartadas++; return; }
      const chave = `${q.id}|${hashTexto(q.enunciado.toLowerCase())}`;
      if (vistas.has(q.id) || vistas.has(chave)) { duplicadas++; return; }
      vistas.add(q.id); vistas.add(chave);
      fontes[q.fonte] = (fontes[q.fonte] ?? 0) + 1;
      questoes.push(q);
    });
  };
  absorver(banco, "banco-tce");
  absorver(bancoExtra, "banco-extra");
  absorver(bancoExtra2, "banco-extra2");
  return { questoes, descartadas, duplicadas, fontes };
}

const porBloco = (questoes) => ({
  gerais: questoes.filter((q) => q.bloco === "gerais"),
  especificos: questoes.filter((q) => q.bloco === "especificos"),
});

/**
 * O que o banco de hoje consegue montar, sem montar nada: disponíveis
 * por bloco/área, quanto falta para as 70 e os avisos honestos. Serve
 * para a UI avisar ANTES de começar se o banco um dia não fechar a
 * prova (hoje fecha: 70 questões, 115 pontos).
 */
export function resumoBanco(opcoes = {}) {
  const { questoes, descartadas, duplicadas, fontes } = normalizarBanco(opcoes);
  const blocos = porBloco(questoes);
  const montar = (bloco) => {
    const alvo = ESTRUTURA_PROVA_TCE[bloco].questoes;
    const disponiveis = blocos[bloco].length;
    return {
      alvo, disponiveis, selecionaveis: Math.min(alvo, disponiveis),
      faltam: Math.max(0, alvo - disponiveis),
      peso: ESTRUTURA_PROVA_TCE[bloco].peso,
      pontosMaximos: Math.min(alvo, disponiveis) * ESTRUTURA_PROVA_TCE[bloco].peso,
    };
  };
  const gerais = montar("gerais");
  const especificos = montar("especificos");
  const totalSelecionavel = gerais.selecionaveis + especificos.selecionaveis;
  const avisos = [];
  if (gerais.faltam) avisos.push(
    `Banco com ${gerais.disponiveis} questões de Gerais: faltam ${gerais.faltam} para as 25 da prova.`);
  if (especificos.faltam) avisos.push(
    `Banco com ${especificos.disponiveis} questões de Específicos: faltam ${especificos.faltam} para as 45 da prova.`);
  return {
    completo: totalSelecionavel === ESTRUTURA_PROVA_TCE.totalQuestoes,
    totalNoBanco: questoes.length,
    totalSelecionavel,
    totalAlvo: ESTRUTURA_PROVA_TCE.totalQuestoes,
    pontosMaximos: gerais.pontosMaximos + especificos.pontosMaximos,
    pontosAlvo: ESTRUTURA_PROVA_TCE.pontosMaximos,
    gerais, especificos, descartadas, duplicadas, fontes, avisos,
    porArea: AREAS_TCE.map((a) => ({
      area: a.area, bloco: a.bloco, peso: a.peso,
      questoesNaProva: a.questoesNaProva,
      disponiveis: questoes.filter((q) => q.area === a.area).length,
    })),
  };
}

/* ---------------- montar o simulado ---------------- */

// Cota de cada área dentro do bloco: proporcional às questões que a
// área tem na prova, limitada ao que o banco tem; a sobra de quem não
// alcança a cota é redistribuída para quem tem questão sobrando.
function cotasPorArea(bloco, alvo, disponiveisPorArea) {
  const areas = AREAS_TCE.filter((a) => a.bloco === bloco);
  const totalProva = areas.reduce((s, a) => s + a.questoesNaProva, 0);
  const cotas = new Map(areas.map((a) => [a.area, 0]));
  // Áreas fora do mapa (banco extra com área própria) entram no fim,
  // só recebem questão se sobrar vaga depois das áreas do edital.
  const extras = [...disponiveisPorArea.keys()].filter((nome) => !cotas.has(nome));
  for (const nome of extras) cotas.set(nome, 0);
  const ideal = (nome) => {
    const a = areas.find((x) => x.area === nome);
    return a ? (alvo * a.questoesNaProva) / totalProva : 0;
  };
  let restantes = alvo;
  while (restantes > 0) {
    let melhor = null;
    let melhorDeficit = -Infinity;
    for (const nome of cotas.keys()) {
      if (cotas.get(nome) >= (disponiveisPorArea.get(nome) ?? 0)) continue;
      const deficit = ideal(nome) - cotas.get(nome);
      if (deficit > melhorDeficit) { melhorDeficit = deficit; melhor = nome; }
    }
    if (melhor === null) break; // banco acabou
    cotas.set(melhor, cotas.get(melhor) + 1);
    restantes--;
  }
  return cotas;
}

// Escolhe `quantidade` questões da área espalhando pelos tópicos
// (rodízio), para o simulado não virar 4 questões do mesmo tópico.
function escolherDaArea(questoesDaArea, quantidade, rng) {
  const porTopico = new Map();
  for (const q of questoesDaArea) {
    const chave = q.topicoId ?? q.topico;
    if (!porTopico.has(chave)) porTopico.set(chave, []);
    porTopico.get(chave).push(q);
  }
  const filas = [...porTopico.values()].map((lista) => embaralhar(lista, rng));
  const escolhidas = [];
  while (escolhidas.length < quantidade && filas.some((f) => f.length)) {
    for (const fila of filas) {
      if (escolhidas.length >= quantidade) break;
      if (fila.length) escolhidas.push(fila.shift());
    }
  }
  return escolhidas;
}

const LETRAS = ["A", "B", "C", "D", "E", "F"];

/**
 * Monta um simulado estilo prova.
 *
 * @param {object} [opcoes]
 * @param {string|number} [opcoes.semente="covil-tce"] mesma semente =
 *   mesmo simulado (questões, ordem e alternativas). A UI pode passar
 *   Date.now() para variar a cada tentativa.
 * @param {object[]} [opcoes.banco] banco principal (padrão: BANCO_TCE)
 * @param {object[]} [opcoes.bancoExtra] questões autorais extras
 *   (padrão: BANCO_TCE_EXTRA; [] desliga o extra)
 * @param {number} [opcoes.quantidadeGerais=25] alvo de Gerais
 * @param {number} [opcoes.quantidadeEspecificos=45] alvo de Específicos
 * @param {boolean} [opcoes.permitirExcedente=false] se true e faltar
 *   questão num bloco, completa o total com o outro bloco marcando
 *   `excedente: true` (distorce o peso; o padrão honesto é não completar)
 * @param {"blocos"|"embaralhada"} [opcoes.ordem="blocos"] blocos =
 *   Gerais primeiro, como no caderno de prova
 * @param {boolean} [opcoes.embaralharAlternativas=true]
 * @param {number} [opcoes.minutosPorQuestao=3] ritmo de treino sugerido
 *   para o cronômetro (não é a duração oficial do edital)
 * @returns {{id:string, tipo:string, semente:*, questoes:object[],
 *   cronometro:object, metadados:object}} cada questão traz numero,
 *   bloco, area, topico, peso, alternativas já embaralhadas,
 *   indiceCorreta/letraCorreta, gabarito e dica.
 */
export function montarSimulado(opcoes = {}) {
  const {
    semente = "covil-tce",
    quantidadeGerais = ESTRUTURA_PROVA_TCE.gerais.questoes,
    quantidadeEspecificos = ESTRUTURA_PROVA_TCE.especificos.questoes,
    permitirExcedente = false,
    ordem = "blocos",
    embaralharAlternativas = true,
    minutosPorQuestao = 3,
  } = opcoes;
  const rng = criarRng(semente);
  const { questoes: banco, descartadas, duplicadas, fontes } = normalizarBanco(opcoes);
  const blocos = porBloco(banco);
  const alvos = { gerais: quantidadeGerais, especificos: quantidadeEspecificos };

  const selecionadas = { gerais: [], especificos: [] };
  for (const bloco of ["gerais", "especificos"]) {
    const porArea = new Map();
    for (const q of blocos[bloco]) {
      if (!porArea.has(q.area)) porArea.set(q.area, []);
      porArea.get(q.area).push(q);
    }
    const disponiveis = new Map([...porArea].map(([nome, lista]) => [nome, lista.length]));
    const cotas = cotasPorArea(bloco, alvos[bloco], disponiveis);
    for (const [area, cota] of cotas) {
      if (cota > 0) selecionadas[bloco].push(...escolherDaArea(porArea.get(area) ?? [], cota, rng));
    }
  }

  // Excedente só se pedido explicitamente, e sempre marcado.
  const excedentes = [];
  if (permitirExcedente) {
    const totalAlvo = quantidadeGerais + quantidadeEspecificos;
    const usadas = new Set([...selecionadas.gerais, ...selecionadas.especificos].map((q) => q.id));
    const sobra = embaralhar(banco.filter((q) => !usadas.has(q.id)), rng);
    while (selecionadas.gerais.length + selecionadas.especificos.length
        + excedentes.length < totalAlvo && sobra.length) {
      excedentes.push({ ...sobra.shift(), excedente: true });
    }
  }

  let ordenadas = ordem === "embaralhada"
    ? embaralhar([...selecionadas.gerais, ...selecionadas.especificos, ...excedentes], rng)
    : [...embaralhar(selecionadas.gerais, rng),
       ...embaralhar(selecionadas.especificos, rng),
       ...excedentes];

  ordenadas = ordenadas.map((q, i) => {
    const alternativas = embaralharAlternativas ? embaralhar(q.alternativas, rng) : [...q.alternativas];
    const indiceCorreta = alternativas.indexOf(q.correta);
    return {
      ...q, numero: i + 1, alternativas, indiceCorreta,
      letraCorreta: LETRAS[indiceCorreta] ?? null,
    };
  });

  const resumoBloco = (bloco) => {
    const doBloco = ordenadas.filter((q) => q.bloco === bloco && !q.excedente);
    return {
      alvo: alvos[bloco],
      selecionadas: doBloco.length,
      disponiveis: blocos[bloco].length,
      faltam: Math.max(0, alvos[bloco] - doBloco.length),
      peso: ESTRUTURA_PROVA_TCE[bloco].peso,
      pontosMaximos: doBloco.reduce((s, q) => s + q.peso, 0),
    };
  };
  const gerais = resumoBloco("gerais");
  const especificos = resumoBloco("especificos");
  const pontosMaximos = ordenadas.reduce((s, q) => s + q.peso, 0);
  const completo = gerais.faltam === 0 && especificos.faltam === 0 && excedentes.length === 0;
  const avisos = [];
  if (gerais.faltam) avisos.push(
    `Simulado com ${gerais.selecionadas} de ${gerais.alvo} questões de Gerais: o banco autoral ainda não tem as outras ${gerais.faltam}.`);
  if (especificos.faltam) avisos.push(
    `Simulado com ${especificos.selecionadas} de ${especificos.alvo} questões de Específicos: o banco autoral ainda não tem as outras ${especificos.faltam}.`);
  if (excedentes.length) avisos.push(
    `${excedentes.length} questão(ões) excedente(s) de outro bloco completaram o total a pedido; o peso final não é o da prova.`);
  if (!ordenadas.length) avisos.push("Banco sem questões objetivas aproveitáveis.");

  const duracaoSegundos = Math.round(ordenadas.length * minutosPorQuestao * 60);
  return {
    id: `sim-tce-${hashTexto(`${semente}:${ordenadas.map((q) => q.id).join(",")}`).toString(36)}`,
    tipo: "simulado-tce",
    semente,
    questoes: ordenadas,
    cronometro: {
      duracaoSegundos,
      duracaoMinutos: Math.round(duracaoSegundos / 60),
      minutosPorQuestao,
      fonte: "ritmo de treino sugerido (não é a duração oficial do edital)",
    },
    metadados: {
      completo,
      totalQuestoes: ordenadas.length,
      totalAlvo: quantidadeGerais + quantidadeEspecificos,
      pontosMaximos,
      pontosAlvo: quantidadeGerais * ESTRUTURA_PROVA_TCE.gerais.peso
        + quantidadeEspecificos * ESTRUTURA_PROVA_TCE.especificos.peso,
      gerais, especificos,
      excedentes: excedentes.length,
      banco: { total: banco.length, descartadas, duplicadas, fontes },
      avisos,
    },
  };
}

/* ---------------- cronômetro (puro, tempo injetado) ---------------- */

const paraMs = (agora) => {
  if (agora instanceof Date) return agora.getTime();
  if (typeof agora === "number") return agora;
  const t = Date.parse(agora);
  return Number.isNaN(t) ? Date.now() : t;
};

/** Cria o estado do cronômetro. `agora` em ms/Date/ISO (padrão: agora). */
export function criarCronometro({ duracaoSegundos, agora } = {}) {
  return {
    duracaoSegundos: Math.max(0, Math.round(duracaoSegundos ?? 0)),
    inicioEm: paraMs(agora ?? Date.now()),
    pausadoEm: null,
    pausaAcumuladaMs: 0,
  };
}

/** Pausa (devolve um cronômetro novo; pausar de novo não faz nada). */
export function pausarCronometro(cronometro, agora) {
  if (!cronometro || cronometro.pausadoEm !== null) return cronometro;
  return { ...cronometro, pausadoEm: paraMs(agora ?? Date.now()) };
}

/** Retoma um cronômetro pausado, descontando o tempo de pausa. */
export function retomarCronometro(cronometro, agora) {
  if (!cronometro || cronometro.pausadoEm === null) return cronometro;
  const t = paraMs(agora ?? Date.now());
  return {
    ...cronometro, pausadoEm: null,
    pausaAcumuladaMs: cronometro.pausaAcumuladaMs + Math.max(0, t - cronometro.pausadoEm),
  };
}

/** Segundos decorridos (sem contar pausas), nunca negativos. */
export function tempoDecorridoSegundos(cronometro, agora) {
  if (!cronometro) return 0;
  const fim = cronometro.pausadoEm ?? paraMs(agora ?? Date.now());
  const ms = fim - cronometro.inicioEm - cronometro.pausaAcumuladaMs;
  return Math.max(0, Math.floor(ms / 1000));
}

/** Segundos que faltam (0 quando acabou). */
export function tempoRestanteSegundos(cronometro, agora) {
  if (!cronometro) return 0;
  return Math.max(0, cronometro.duracaoSegundos - tempoDecorridoSegundos(cronometro, agora));
}

/** true quando o tempo do simulado acabou. */
export function cronometroExpirado(cronometro, agora) {
  return Boolean(cronometro) && tempoRestanteSegundos(cronometro, agora) <= 0;
}

/** Formata segundos como "1:23:45" ou "23:45". */
export function formatarTempo(segundos) {
  const s = Math.max(0, Math.round(segundos ?? 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? `${h}:` : ""}${mm}:${String(r).padStart(2, "0")}`;
}

/* ---------------- correção ponderada e desempenho ---------------- */

/**
 * Converte uma resposta para o índice da alternativa, ou null (branco).
 * Aceita índice (0..), letra ("A".."E", maiúscula ou não) ou o texto
 * exato da alternativa — a UI escolhe o formato que já tiver.
 */
export function normalizarResposta(questao, resposta) {
  if (resposta === null || resposta === undefined || resposta === "") return null;
  if (typeof resposta === "number") {
    return Number.isInteger(resposta) && resposta >= 0
      && resposta < questao.alternativas.length ? resposta : null;
  }
  const texto = String(resposta).trim();
  if (/^[a-fA-F]$/.test(texto)) {
    const i = LETRAS.indexOf(texto.toUpperCase());
    return i < questao.alternativas.length ? i : null;
  }
  const i = questao.alternativas.indexOf(texto);
  return i >= 0 ? i : null;
}

const arred1 = (n) => Math.round(n * 10) / 10;
const percentual = (parte, total) => (total > 0 ? arred1((parte / total) * 100) : 0);

function agruparDesempenho(detalhe, chave) {
  const grupos = new Map();
  for (const d of detalhe) {
    const nome = d[chave] ?? "Sem grupo";
    if (!grupos.has(nome)) {
      grupos.set(nome, {
        [chave]: nome, bloco: d.bloco, area: d.area, topicoId: d.topicoId,
        questoes: 0, acertos: 0, erros: 0, emBranco: 0,
        pontos: 0, pontosMaximos: 0, pontosPerdidos: 0,
      });
    }
    const g = grupos.get(nome);
    g.questoes++;
    g.pontosMaximos += d.peso;
    if (d.emBranco) g.emBranco++;
    else if (d.acertou) { g.acertos++; g.pontos += d.peso; }
    else g.erros++;
    g.pontosPerdidos = g.pontosMaximos - g.pontos;
  }
  return [...grupos.values()]
    .map((g) => ({ ...g, percentual: percentual(g.pontos, g.pontosMaximos) }))
    .sort((a, b) => b.pontosPerdidos - a.pontosPerdidos
      || a.percentual - b.percentual || String(a[chave]).localeCompare(String(b[chave])));
}

/** Desempenho por área (disciplina), pior perda de pontos primeiro. */
export function desempenhoPorArea(resultado) {
  return agruparDesempenho(resultado?.detalhe ?? [], "area");
}

/** Desempenho por tópico do mapa, pior perda de pontos primeiro. */
export function desempenhoPorTopico(resultado) {
  return agruparDesempenho(resultado?.detalhe ?? [], "topico");
}

/**
 * Áreas para atacar primeiro: ordena por pontos perdidos (peso conta:
 * errar Específico perde 2, errar Gerais perde 1) e corta no limite.
 */
export function areasPrioritarias(resultado, limite = 5) {
  return desempenhoPorArea(resultado)
    .filter((a) => a.pontosPerdidos > 0)
    .slice(0, Math.max(0, limite));
}

/**
 * Corrige o simulado com os pesos da prova (Gerais 1, Específicos 2).
 *
 * @param {object|object[]} simulado retorno de montarSimulado (ou só as questões)
 * @param {Array|object} respostas lista alinhada às questões, ou mapa
 *   { questaoId: resposta }; cada resposta pode ser índice, letra ou texto
 * @param {object} [opcoes]
 * @param {number} [opcoes.tempoSegundos] tempo gasto, para o registro
 * @returns resultado com pontos/pontosMaximos, percentual (de pontos),
 *   porBloco, porArea, porTopico, detalhe questão a questão (com
 *   gabarito comentado), leitura honesta e — se o simulado foi menor
 *   que a prova — a projeção proporcional para 115 pontos, rotulada
 *   como projeção de treino, não como nota.
 */
export function corrigirSimulado(simulado, respostas = [], { tempoSegundos } = {}) {
  const questoes = Array.isArray(simulado) ? simulado : (simulado?.questoes ?? []);
  const respostaDe = (q, i) => (Array.isArray(respostas) ? respostas[i] : respostas?.[q.id]);

  const detalhe = questoes.map((q, i) => {
    const indiceResposta = normalizarResposta(q, respostaDe(q, i));
    const emBranco = indiceResposta === null;
    const acertou = !emBranco && indiceResposta === q.indiceCorreta;
    return {
      numero: q.numero ?? i + 1, id: q.id, topicoId: q.topicoId, topico: q.topico,
      area: q.area, bloco: q.bloco, peso: q.peso, excedente: Boolean(q.excedente),
      enunciado: q.enunciado, alternativas: q.alternativas,
      indiceResposta,
      letraResposta: emBranco ? null : LETRAS[indiceResposta],
      resposta: emBranco ? null : q.alternativas[indiceResposta],
      indiceCorreta: q.indiceCorreta, letraCorreta: q.letraCorreta,
      correta: q.correta, acertou, emBranco,
      pontos: acertou ? q.peso : 0,
      gabarito: q.gabarito, dica: q.dica,
    };
  });

  const soma = (lista, campo) => lista.reduce((s, d) => s + d[campo], 0);
  const pontos = soma(detalhe, "pontos");
  const pontosMaximos = soma(detalhe, "peso");
  const acertos = detalhe.filter((d) => d.acertou).length;
  const emBranco = detalhe.filter((d) => d.emBranco).length;
  const pct = percentual(pontos, pontosMaximos);

  const porBloco = {};
  for (const bloco of ["gerais", "especificos"]) {
    const doBloco = detalhe.filter((d) => d.bloco === bloco);
    porBloco[bloco] = {
      questoes: doBloco.length,
      acertos: doBloco.filter((d) => d.acertou).length,
      erros: doBloco.filter((d) => !d.acertou && !d.emBranco).length,
      emBranco: doBloco.filter((d) => d.emBranco).length,
      pontos: soma(doBloco, "pontos"),
      pontosMaximos: soma(doBloco, "peso"),
      percentual: percentual(soma(doBloco, "pontos"), soma(doBloco, "peso")),
    };
  }

  const resultado = {
    tipo: "resultado-simulado-tce",
    simuladoId: Array.isArray(simulado) ? null : (simulado?.id ?? null),
    semente: Array.isArray(simulado) ? null : (simulado?.semente ?? null),
    totalQuestoes: detalhe.length,
    respondidas: detalhe.length - emBranco,
    acertos, erros: detalhe.length - acertos - emBranco, emBranco,
    pontos, pontosMaximos, percentual: pct,
    percentualAcertos: percentual(acertos, detalhe.length),
    tempoSegundos: tempoSegundos ?? null,
    segundosPorQuestao: tempoSegundos && detalhe.length
      ? Math.round(tempoSegundos / detalhe.length) : null,
    porBloco,
    detalhe,
    completo: Array.isArray(simulado) ? null : Boolean(simulado?.metadados?.completo),
  };
  resultado.porArea = desempenhoPorArea(resultado);
  resultado.porTopico = desempenhoPorTopico(resultado);
  resultado.areasPrioritarias = areasPrioritarias(resultado);

  if (pontosMaximos > 0 && pontosMaximos < ESTRUTURA_PROVA_TCE.pontosMaximos) {
    resultado.projecao = {
      pontosProjetados: arred1((pct / 100) * ESTRUTURA_PROVA_TCE.pontosMaximos),
      pontosAlvo: ESTRUTURA_PROVA_TCE.pontosMaximos,
      aviso: "Projeção proporcional de treino (o simulado foi menor que a prova); não é nota nem previsão de aprovação.",
    };
  }
  resultado.leitura = !detalhe.length
    ? "Simulado sem questões: nada para corrigir."
    : pct >= 80 ? "Desempenho forte neste treino. Manter com simulados cronometrados e revisão dos erros."
    : pct >= 65 ? "Bom desempenho de treino. As áreas prioritárias abaixo são onde os pontos estão vazando."
    : pct >= 50 ? "Desempenho mediano de treino: dá para subir bastante atacando as áreas prioritárias e o banco de erros."
    : "Base ainda frágil neste treino. Voltar aos tópicos das áreas prioritárias antes de outro simulado completo.";
  return resultado;
}

/* ---------------- datas (dia ISO, sem depender de fuso) ---------------- */

const pad2 = (n) => String(n).padStart(2, "0");

/**
 * Converte Date/ms/"AAAA-MM-DD"/ISO para o dia "AAAA-MM-DD".
 * Date e ms usam o calendário local de quem está usando; texto ISO é
 * tomado como está. É o formato de proximaRevisao e do cronograma.
 */
export function dataISO(entrada = new Date()) {
  if (typeof entrada === "string" && /^\d{4}-\d{2}-\d{2}/.test(entrada)) {
    return entrada.slice(0, 10);
  }
  const d = entrada instanceof Date ? entrada : new Date(paraMs(entrada));
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

const paraUTC = (iso) => {
  const [a, m, d] = iso.split("-").map(Number);
  return Date.UTC(a, m - 1, d);
};

/** Soma dias a um dia ISO e devolve outro dia ISO. */
export function somarDias(iso, dias) {
  const d = new Date(paraUTC(dataISO(iso)) + dias * 86400000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

/** Dias de `de` até `ate` (positivo se `ate` está no futuro). */
export function diferencaDias(de, ate) {
  return Math.round((paraUTC(dataISO(ate)) - paraUTC(dataISO(de))) / 86400000);
}

const DIAS_SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira",
  "quinta-feira", "sexta-feira", "sábado"];
const diaSemanaDe = (iso) => new Date(paraUTC(iso)).getUTCDay();
const ddmm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/* ---------------- banco de erros ---------------- */

/** Intervalos de revisão espaçada (dias) por sequência de acertos. */
export const INTERVALOS_REVISAO_DIAS = Object.freeze([1, 3, 7, 15, 30]);

/**
 * Extrai os erros (e, por padrão, os em branco) de um resultado de
 * corrigirSimulado, no formato que alimenta o banco de erros.
 */
export function extrairErros(resultado, { incluirEmBranco = true } = {}) {
  return (resultado?.detalhe ?? [])
    .filter((d) => !d.acertou && (incluirEmBranco || !d.emBranco))
    .map((d) => ({ ...d, motivo: d.emBranco ? "em-branco" : "erro" }));
}

function aplicarTentativa(entrada, detalhe, hoje, agoraISO) {
  const acertou = Boolean(detalhe.acertou);
  const sequenciaAcertos = acertou ? (entrada.sequenciaAcertos ?? 0) + 1 : 0;
  const intervaloDias = acertou
    ? INTERVALOS_REVISAO_DIAS[Math.min(sequenciaAcertos, INTERVALOS_REVISAO_DIAS.length - 1)]
    : INTERVALOS_REVISAO_DIAS[0];
  return {
    ...entrada,
    id: detalhe.id, topicoId: detalhe.topicoId, topico: detalhe.topico,
    area: detalhe.area, bloco: detalhe.bloco, peso: detalhe.peso,
    enunciado: detalhe.enunciado, alternativas: detalhe.alternativas,
    correta: detalhe.correta, gabarito: detalhe.gabarito, dica: detalhe.dica,
    erros: (entrada.erros ?? 0) + (acertou ? 0 : 1),
    acertos: (entrada.acertos ?? 0) + (acertou ? 1 : 0),
    emBranco: (entrada.emBranco ?? 0) + (detalhe.emBranco ? 1 : 0),
    tentativas: (entrada.tentativas ?? 0) + 1,
    sequenciaAcertos,
    ultimoResultado: acertou ? "acerto" : detalhe.emBranco ? "em-branco" : "erro",
    ultimaResposta: detalhe.resposta ?? null,
    primeiraVezEm: entrada.primeiraVezEm ?? agoraISO,
    ultimaVezEm: agoraISO,
    ultimaRevisao: hoje,
    intervaloDias,
    proximaRevisao: somarDias(hoje, intervaloDias),
    dominada: sequenciaAcertos >= 3,
  };
}

/**
 * Atualiza o banco de erros (mapa id -> entrada, como em
 * estado.bancoErros) com um resultado de simulado. Erros e em branco
 * entram/voltam com revisão para amanhã; acerto de questão que já
 * estava no banco espaça a revisão (3, 7, 15 dias) e marca dominada
 * na 3ª sequência. Acerto de questão fora do banco não entra (senão o
 * banco de erros vira banco de tudo), salvo `registrarAcertos: true`.
 * Puro: devolve um mapa novo, o atual não é alterado.
 */
export function atualizarBancoErros(bancoAtual = {}, resultado, opcoes = {}) {
  const { agora = Date.now(), registrarAcertos = false } = opcoes;
  const hoje = dataISO(agora);
  const agoraISO = new Date(paraMs(agora)).toISOString();
  const novo = { ...(bancoAtual ?? {}) };
  for (const detalhe of resultado?.detalhe ?? []) {
    const existente = novo[detalhe.id];
    if (detalhe.acertou && !existente && !registrarAcertos) continue;
    novo[detalhe.id] = aplicarTentativa(existente ?? {}, detalhe, hoje, agoraISO);
  }
  return novo;
}

/**
 * Registra a revisão de uma questão do banco de erros (acertou ou não
 * na fila de revisão) e reagenda a próxima. Questão desconhecida
 * devolve o banco como está.
 */
export function registrarRevisaoErro(bancoAtual = {}, questaoId, acertou, opcoes = {}) {
  const entrada = bancoAtual?.[questaoId];
  if (!entrada) return { ...(bancoAtual ?? {}) };
  const { agora = Date.now(), resposta = null } = opcoes;
  const detalhe = {
    ...entrada, acertou: Boolean(acertou), emBranco: false, resposta,
  };
  return {
    ...bancoAtual,
    [questaoId]: aplicarTentativa(entrada, detalhe, dataISO(agora),
      new Date(paraMs(agora)).toISOString()),
  };
}

const entradasDoBanco = (banco) => Object.values(banco ?? {})
  .filter((e) => e && typeof e === "object" && e.id);

/**
 * Fila de revisão do dia: vencidas primeiro (mais atrasada na frente),
 * desempate por peso da questão e nº de erros. Dominadas ficam fora,
 * salvo `incluirDominadas`. Cada item ganha `vencida` e `diasAtraso`.
 */
export function filaRevisaoErros(banco = {}, opcoes = {}) {
  const { hoje = new Date(), limite, incluirFuturas = false,
    incluirDominadas = false } = opcoes;
  const dia = dataISO(hoje);
  const fila = entradasDoBanco(banco)
    .filter((e) => incluirDominadas || !e.dominada)
    .map((e) => {
      const diasAtraso = e.proximaRevisao ? diferencaDias(e.proximaRevisao, dia) : 0;
      return { ...e, vencida: diasAtraso >= 0, diasAtraso: Math.max(0, diasAtraso) };
    })
    .filter((e) => incluirFuturas || e.vencida)
    .sort((a, b) => b.diasAtraso - a.diasAtraso
      || (b.peso ?? 0) - (a.peso ?? 0)
      || (b.erros ?? 0) - (a.erros ?? 0)
      || String(a.id).localeCompare(String(b.id)));
  return limite ? fila.slice(0, Math.max(0, limite)) : fila;
}

/** Resumo do banco de erros para a UI (totais, vencidas, por área). */
export function resumoBancoErros(banco = {}, { hoje = new Date() } = {}) {
  const entradas = entradasDoBanco(banco);
  const fila = filaRevisaoErros(banco, { hoje });
  const porArea = {};
  for (const e of entradas) {
    if (e.dominada) continue;
    porArea[e.area ?? "Sem área"] = (porArea[e.area ?? "Sem área"] ?? 0) + 1;
  }
  return {
    total: entradas.length,
    ativas: entradas.filter((e) => !e.dominada).length,
    dominadas: entradas.filter((e) => e.dominada).length,
    vencidasHoje: fila.length,
    errosAcumulados: entradas.reduce((s, e) => s + (e.erros ?? 0), 0),
    porArea: Object.entries(porArea)
      .map(([area, questoes]) => ({ area, questoes }))
      .sort((a, b) => b.questoes - a.questoes),
  };
}

/**
 * Monta uma revisão jogável a partir do banco de erros: questões no
 * mesmo formato do simulado (alternativas embaralhadas pela semente),
 * para a Prática reusar a tela de questão e depois chamar
 * registrarRevisaoErro() ou atualizarBancoErros() com a correção.
 */
export function montarRevisaoErros(banco = {}, opcoes = {}) {
  const { semente = "revisao-erros", limite = 20 } = opcoes;
  const rng = criarRng(semente);
  const fila = filaRevisaoErros(banco, { ...opcoes, limite });
  const questoes = fila.map((e, i) => {
    const alternativas = embaralhar(e.alternativas ?? [], rng);
    const indiceCorreta = alternativas.indexOf(e.correta);
    return {
      id: e.id, numero: i + 1, topicoId: e.topicoId, topico: e.topico,
      area: e.area, bloco: e.bloco, peso: e.peso ?? 1,
      enunciado: e.enunciado, alternativas, correta: e.correta,
      indiceCorreta, letraCorreta: LETRAS[indiceCorreta] ?? null,
      gabarito: e.gabarito ?? "", dica: e.dica ?? "",
      origem: "banco-erros", errosAnteriores: e.erros ?? 0,
      diasAtraso: e.diasAtraso,
    };
  });
  return {
    id: `revisao-erros-${hashTexto(`${semente}:${questoes.map((q) => q.id).join(",")}`).toString(36)}`,
    tipo: "revisao-erros-tce",
    semente,
    questoes,
    metadados: {
      totalQuestoes: questoes.length,
      avisos: questoes.length ? []
        : ["Nenhum erro vencido para revisar hoje."],
    },
  };
}

/* ---------------- cronograma regressivo até a prova ---------------- */

const FASES = [
  { id: "base", nome: "Base", minDias: 57, questoesDia: 25, discursivasSemana: 1,
    foco: "Cobrir o conteúdo das áreas de maior peso sem pressa de simulado completo." },
  { id: "consolidacao", nome: "Consolidação", minDias: 29, questoesDia: 35, discursivasSemana: 2,
    foco: "Questões por área todo dia, simulado cronometrado no sábado e discursiva 2x na semana." },
  { id: "reta-final", nome: "Reta final", minDias: 15, questoesDia: 45, discursivasSemana: 2,
    foco: "Ritmo de prova: simulado semanal, banco de erros em dia e nada de conteúdo novo pesado." },
  { id: "revisao-final", nome: "Revisão final", minDias: 8, questoesDia: 35, discursivasSemana: 1,
    foco: "Revisar erros e resumos, um último simulado e fechar as lacunas das áreas prioritárias." },
  { id: "semana-da-prova", nome: "Semana da prova", minDias: 1, questoesDia: 20, discursivasSemana: 0,
    foco: "Leveza: revisão curta, sono em dia e logística da prova resolvida." },
];

/** Fase do cronograma conforme os dias que faltam para a prova. */
export function faseDoCronograma(diasRestantes) {
  if (diasRestantes < 0) return { id: "encerrado", nome: "Prova já passou",
    questoesDia: 0, discursivasSemana: 0, foco: "Cronograma encerrado." };
  if (diasRestantes === 0) return { id: "prova", nome: "Dia da prova",
    questoesDia: 0, discursivasSemana: 0, foco: "Prova hoje. Boa prova!" };
  const fase = FASES.find((f) => diasRestantes >= f.minDias) ?? FASES[FASES.length - 1];
  return { ...fase };
}

const AREAS_ESPEC = AREAS_TCE.filter((a) => a.bloco === "especificos")
  .slice().sort((a, b) => b.questoesNaProva - a.questoesNaProva
    || a.area.localeCompare(b.area));
const AREAS_GERAIS = AREAS_TCE.filter((a) => a.bloco === "gerais")
  .slice().sort((a, b) => b.questoesNaProva - a.questoesNaProva
    || a.area.localeCompare(b.area));

// Foco do dia gira pelas áreas (Específicos pesam mais, então todo dia
// tem uma; Gerais entram em rodízio). O índice vem dos dias que
// faltam, então o plano de um dia é o mesmo seja quando for gerado.
function focoDoDia(diasRestantes) {
  const i = Math.abs(diasRestantes);
  return {
    especificos: AREAS_ESPEC[i % AREAS_ESPEC.length].area,
    gerais: AREAS_GERAIS[i % AREAS_GERAIS.length].area,
  };
}

function planoDeUmDia(data, { dataProva, horasPorDia, diaDescanso, questoesSimulado }) {
  const diasRestantes = diferencaDias(data, dataProva);
  const fase = faseDoCronograma(diasRestantes);
  const diaSemana = diaSemanaDe(data);
  const base = {
    data, diaSemana: DIAS_SEMANA[diaSemana], diasRestantes,
    fase: fase.id, faseNome: fase.nome,
  };
  if (diasRestantes < 0) return { ...base, tipo: "encerrado", foco: null,
    metas: { questoes: 0, minutos: 0, simulado: false, discursiva: false, revisaoErros: 0 },
    blocos: [], marcos: [] };
  if (diasRestantes === 0) return { ...base, tipo: "prova", foco: null,
    metas: { questoes: 0, minutos: 0, simulado: false, discursiva: false, revisaoErros: 0 },
    blocos: [], marcos: ["Prova objetiva + discursiva do TCE-GO. Chegar cedo, com documento e caneta preta."] };
  if (diasRestantes === 1) return { ...base, tipo: "vespera",
    foco: focoDoDia(diasRestantes),
    metas: { questoes: 10, minutos: 60, simulado: false, discursiva: false, revisaoErros: 10 },
    blocos: [{ tipo: "revisao-leve", descricao: "Só banco de erros e resumos, no máximo 1h. Nada de simulado.",
      questoes: 10, minutos: 60 }],
    marcos: ["Véspera: separar documento, conferir local/horário e dormir cedo."] };
  if (diaSemana === diaDescanso) return { ...base, tipo: "descanso", foco: null,
    metas: { questoes: 0, minutos: 0, simulado: false, discursiva: false, revisaoErros: 0 },
    blocos: [], marcos: ["Descanso programado: recuperar também faz parte do plano."] };

  const foco = focoDoDia(diasRestantes);
  // Simulado cronometrado no sábado (a prova é domingo), fora da semana final.
  const ehSimulado = diaSemana === 6 && diasRestantes > 7;
  // Discursiva em dias fixos conforme a fase (ter/qui, +sáb se couber).
  const diasDiscursiva = [2, 4, 6].slice(0, fase.discursivasSemana);
  const ehDiscursiva = !ehSimulado && diasDiscursiva.includes(diaSemana);

  let questoes = fase.questoesDia;
  if (horasPorDia > 0) {
    // ~12 questões/h contando a revisão do gabarito de cada uma.
    questoes = Math.min(70, Math.max(10, Math.round(horasPorDia * 12)));
  }
  if (ehSimulado) questoes = questoesSimulado;

  const revisaoErros = ehSimulado ? 0 : Math.max(5, Math.round(questoes * 0.2));
  const qEspec = ehSimulado ? 0 : Math.round((questoes - revisaoErros) * 0.7);
  const qGerais = ehSimulado ? 0 : Math.max(0, questoes - revisaoErros - qEspec);
  const minutosQuestoes = questoes * 3; // ritmo de treino + gabarito
  const minutos = minutosQuestoes + (ehDiscursiva ? 60 : 0);

  const blocos = ehSimulado
    ? [{ tipo: "simulado", descricao: "Simulado TCE-GO cronometrado, sem pausa e sem consultar gabarito no meio.",
        questoes, minutos: minutosQuestoes },
       { tipo: "correcao", descricao: "Corrigir, ler os gabaritos e alimentar o banco de erros.",
        questoes: 0, minutos: 45 }]
    : [
        { tipo: "questoes-especificos", area: foco.especificos, questoes: qEspec,
          minutos: qEspec * 3, descricao: `Questões de ${foco.especificos} (peso 2).` },
        { tipo: "questoes-gerais", area: foco.gerais, questoes: qGerais,
          minutos: qGerais * 3, descricao: `Questões de ${foco.gerais} (peso 1).` },
        { tipo: "revisao-erros", questoes: revisaoErros, minutos: revisaoErros * 3,
          descricao: "Fila do banco de erros vencida hoje." },
        ...(ehDiscursiva ? [{ tipo: "discursiva", questoes: 0, minutos: 60,
          descricao: "Um estudo de caso cronometrado com autoavaliação pela rubrica." }] : []),
      ];

  return {
    ...base, tipo: ehSimulado ? "simulado" : "estudo", foco,
    metas: { questoes, minutos, simulado: ehSimulado,
      discursiva: ehDiscursiva, revisaoErros },
    blocos,
    marcos: ehSimulado ? ["Dia de simulado: tratar como prova de verdade."] : [],
  };
}

/**
 * Plano de um dia só (padrão: hoje), com foco, metas e blocos.
 * Aceita as mesmas opções de cronogramaRegressivo.
 */
export function planoDoDia(opcoes = {}) {
  const { hoje = new Date(), dataProva = DATA_PROVA_TCE_GO,
    horasPorDia, diaDescanso = 0 } = opcoes;
  const questoesSimulado = opcoes.questoesSimulado
    ?? resumoBanco(opcoes).totalSelecionavel;
  return planoDeUmDia(dataISO(hoje),
    { dataProva: dataISO(dataProva), horasPorDia, diaDescanso, questoesSimulado });
}

/**
 * Cronograma regressivo de hoje até a prova (2027-01-17): dias que
 * faltam, fase atual, plano dia a dia, semanas com metas somadas
 * (questões, simulados, discursivas, minutos) e totais do período.
 * O tamanho do simulado de sábado segue o banco de hoje (70 questões
 * com o banco extra; 63 só com o principal) e se ajusta sozinho.
 *
 * @param {object} [opcoes]
 * @param {string|Date|number} [opcoes.hoje] padrão: hoje
 * @param {string} [opcoes.dataProva="2027-01-17"]
 * @param {number} [opcoes.horasPorDia] se informado, dimensiona as
 *   questões/dia (~12/h com revisão de gabarito)
 * @param {number} [opcoes.diaDescanso=0] dia da semana de descanso (0=domingo)
 * @param {boolean} [opcoes.incluirDias=true]
 */
export function cronogramaRegressivo(opcoes = {}) {
  const { hoje = new Date(), dataProva = DATA_PROVA_TCE_GO,
    horasPorDia, diaDescanso = 0, incluirDias = true } = opcoes;
  const inicio = dataISO(hoje);
  const prova = dataISO(dataProva);
  const diasRestantes = diferencaDias(inicio, prova);
  const faseAtual = faseDoCronograma(diasRestantes);
  const questoesSimulado = opcoes.questoesSimulado
    ?? resumoBanco(opcoes).totalSelecionavel;

  const dias = [];
  if (diasRestantes >= 0) {
    for (let i = 0; i <= diasRestantes; i++) {
      dias.push(planoDeUmDia(somarDias(inicio, i),
        { dataProva: prova, horasPorDia, diaDescanso, questoesSimulado }));
    }
  }

  const semanas = [];
  for (let i = 0; i < dias.length; i += 7) {
    const bloco = dias.slice(i, i + 7);
    const soma = (fn) => bloco.reduce((s, d) => s + fn(d), 0);
    semanas.push({
      numero: semanas.length + 1,
      rotulo: `Semana ${semanas.length + 1} · ${ddmm(bloco[0].data)} a ${ddmm(bloco[bloco.length - 1].data)}`,
      inicio: bloco[0].data,
      fim: bloco[bloco.length - 1].data,
      dias: bloco.length,
      diasDeEstudo: bloco.filter((d) => ["estudo", "simulado"].includes(d.tipo)).length,
      fase: bloco[0].fase,
      faseNome: bloco[0].faseNome,
      focoEspecificos: [...new Set(bloco.map((d) => d.foco?.especificos).filter(Boolean))],
      metas: {
        questoes: soma((d) => d.metas.questoes),
        minutos: soma((d) => d.metas.minutos),
        simulados: soma((d) => (d.metas.simulado ? 1 : 0)),
        discursivas: soma((d) => (d.metas.discursiva ? 1 : 0)),
        revisaoErros: soma((d) => d.metas.revisaoErros),
      },
      marcos: bloco.flatMap((d) => d.marcos.map((m) => `${ddmm(d.data)}: ${m}`)),
    });
  }

  const somaDias = (fn) => dias.reduce((s, d) => s + fn(d), 0);
  return {
    dataProva: prova,
    hoje: inicio,
    diasRestantes,
    semanasRestantes: semanas.length,
    faseAtual,
    questoesSimulado,
    hojePlano: dias[0] ?? planoDoDia(opcoes),
    semanas,
    ...(incluirDias ? { dias } : {}),
    totais: {
      questoes: somaDias((d) => d.metas.questoes),
      minutos: somaDias((d) => d.metas.minutos),
      horas: arred1(somaDias((d) => d.metas.minutos) / 60),
      simulados: somaDias((d) => (d.metas.simulado ? 1 : 0)),
      discursivas: somaDias((d) => (d.metas.discursiva ? 1 : 0)),
      diasDeEstudo: dias.filter((d) => ["estudo", "simulado"].includes(d.tipo)).length,
      diasDeDescanso: dias.filter((d) => d.tipo === "descanso").length,
    },
    avisos: diasRestantes < 0
      ? ["A data da prova já passou neste cronograma."]
      : [`Faltam ${diasRestantes} dia(s) para a prova de ${ddmm(prova)}/${prova.slice(0, 4)}; fase atual: ${faseAtual.nome}. ${faseAtual.foco}`],
  };
}

/* ---------------- discursiva: estudo de caso ---------------- */

/**
 * Rubrica de autoavaliação da discursiva (pesos somam 100). É uma
 * rubrica de TREINO montada a partir do que a banca pontua num estudo
 * de caso (diagnóstico, fundamentação, proposta, risco, implantação e
 * redação) — não é o espelho oficial da FCC nem gera nota oficial.
 */
export const RUBRICA_DISCURSIVA = Object.freeze([
  { id: "diagnostico", criterio: "Diagnóstico do problema", peso: 20,
    descricao: "Identificou o problema real do caso (não o tema genérico), causas e restrições citadas no enunciado.",
    proximoPasso: "Antes de escrever, sublinhar contexto, problema, restrições e o que o comando pede; abrir o texto nomeando o problema." },
  { id: "fundamentacao", criterio: "Fundamentação técnica e normativa", peso: 20,
    descricao: "Conceitos, normas e boas práticas corretos e ligados ao caso (LGPD, governança, arquitetura, segurança), sem despejar teoria solta.",
    proximoPasso: "Para cada proposta, citar o fundamento que a sustenta (norma, princípio ou padrão) em uma frase." },
  { id: "proposta", criterio: "Proposta de solução viável", peso: 25,
    descricao: "Solução concreta, proporcional ao órgão e ao prazo, que resolve o problema diagnosticado — não lista de tecnologias.",
    proximoPasso: "Descrever a solução em passos executáveis: o quê, em que ordem e com qual resultado esperado." },
  { id: "seguranca-riscos", criterio: "Segurança, LGPD e riscos", peso: 15,
    descricao: "Tratou dados pessoais, controle de acesso, logs, continuidade e os riscos da própria proposta, com mitigação.",
    proximoPasso: "Fechar cada proposta com o risco principal e como ele é mitigado (acesso, registro, backup, comunicação)." },
  { id: "implantacao", criterio: "Implantação, governança e indicadores", peso: 10,
    descricao: "Plano de implantação (piloto, responsáveis, contratação/fiscalização se couber) e como medir se funcionou.",
    proximoPasso: "Acrescentar piloto, responsáveis e 2-3 indicadores simples de sucesso." },
  { id: "redacao", criterio: "Redação oficial, estrutura e clareza", peso: 10,
    descricao: "Texto impessoal, claro e conciso, com introdução, desenvolvimento e conclusão respondendo ao comando.",
    proximoPasso: "Revisar cortando rodeio: frases curtas, um assunto por parágrafo, conclusão que responde ao comando." },
]);

/** Escala de cada critério da rubrica (0 a 4). */
export const NIVEIS_RUBRICA = Object.freeze([
  { nota: 0, rotulo: "Ausente", descricao: "Não aparece na resposta." },
  { nota: 1, rotulo: "Fraco", descricao: "Menciona, mas errado, genérico ou sem ligar ao caso." },
  { nota: 2, rotulo: "Parcial", descricao: "Presente e razoável, mas incompleto ou pouco fundamentado." },
  { nota: 3, rotulo: "Bom", descricao: "Completo, ligado ao caso e bem fundamentado." },
  { nota: 4, rotulo: "Excelente", descricao: "Completo, preciso e com nuance que a banca premia." },
]);

/** Checklist rápido para conferir antes de entregar o treino. */
export const CHECKLIST_DISCURSIVA = Object.freeze([
  { id: "respondeu-comando", texto: "Respondi exatamente ao que o comando pediu" },
  { id: "problema-nomeado", texto: "Nomeei o problema do caso logo no início" },
  { id: "fundamento-citado", texto: "Citei fundamento (norma/conceito) para a proposta" },
  { id: "risco-tratado", texto: "Tratei segurança/LGPD e o risco principal" },
  { id: "implantacao", texto: "Disse como implantar e como medir o resultado" },
  { id: "revisao-final", texto: "Reli o texto cortando rodeio e erro de português" },
]);

/**
 * Temas AUTORAIS de estudo de caso para treino (não são questões reais
 * da FCC). Cada um traz cenário, comando, restrições e os pontos que
 * uma boa resposta deveria tocar.
 */
export const TEMAS_DISCURSIVA_TCE = Object.freeze([
  { id: "disc-lgpd-incidente", titulo: "Dados pessoais expostos em sistema do órgão",
    area: "Segurança da Informação",
    cenario: "Um sistema web de atendimento ao cidadão foi encontrado com uma rota pública que lista nome, CPF e telefone de usuários cadastrados, sem autenticação. Não há logs de acesso a essa rota e a senha do administrador é compartilhada pela equipe.",
    comando: "Proponha as medidas imediatas e estruturais para tratar o incidente e evitar recorrência, fundamentando na LGPD e em boas práticas de segurança.",
    restricoes: ["O serviço não pode ficar fora do ar por mais de um dia útil.",
      "A equipe de TI é pequena e não há SOC contratado."],
    pontosEsperados: ["Contenção e correção da rota/controle de acesso",
      "Avaliação de comunicação à ANPD e aos titulares (LGPD)",
      "IAM: contas individuais, MFA e menor privilégio",
      "Logs, monitoramento e plano de resposta a incidentes",
      "Prevenção: revisão de código, testes de segurança e treinamento"] },
  { id: "disc-legado-migracao", titulo: "Sistema legado crítico sem manutenção",
    area: "Engenharia de Software",
    cenario: "O órgão depende de um sistema de gestão de processos com 15 anos, sem documentação, rodando num servidor sem suporte e com um único servidor que conhece o código. Novas demandas levam meses e cada alteração quebra outra parte.",
    comando: "Proponha uma estratégia de modernização sem interromper o serviço, indicando arquitetura, gestão de riscos e governança da transição.",
    restricoes: ["Não há orçamento para reescrever tudo de uma vez.",
      "O sistema precisa operar durante toda a transição."],
    pontosEsperados: ["Diagnóstico e mapeamento de dependências/regras",
      "Estrangulamento gradual (strangler) com APIs e testes de regressão",
      "Documentação, gestão do conhecimento e redução do risco de pessoa única",
      "Migração de dados, piloto e plano de retorno (rollback)",
      "Contratação/fiscalização e indicadores da transição"] },
  { id: "disc-alta-disponibilidade", titulo: "Portal fora do ar em pico de demanda",
    area: "SO, Redes e Nuvem",
    cenario: "Todo início de mês, o portal de serviços do órgão cai quando milhares de cidadãos acessam ao mesmo tempo para emitir documentos. O banco de dados é único, não há cache nem balanceamento e o monitoramento só avisa depois que o telefone toca.",
    comando: "Proponha uma arquitetura e um plano de capacidade para o portal suportar os picos, com observabilidade e custos sob controle.",
    restricoes: ["Parte dos dados é sigilosa e exige controle de acesso.",
      "A contratação de nuvem precisa seguir as normas de TIC do órgão."],
    pontosEsperados: ["Diagnóstico do gargalo com métricas antes de escalar",
      "Cache, balanceamento, escala horizontal e fila para tarefas pesadas",
      "Banco: réplicas de leitura, índices e pool de conexões",
      "Observabilidade: logs, métricas, alertas e SLO",
      "Teste de carga, plano de capacidade e governança de custos"] },
  { id: "disc-ia-atendimento", titulo: "Assistente de IA para atendimento ao cidadão",
    area: "IA, Ciência de Dados e Automação",
    cenario: "A ouvidoria quer um assistente de IA que responda dúvidas frequentes usando os manuais e normas do órgão. Há preocupação com respostas inventadas, dados pessoais nas conversas e custo por atendimento.",
    comando: "Proponha a solução (arquitetura com RAG, governança e avaliação) indicando como garantir respostas confiáveis e conformidade com a LGPD.",
    restricoes: ["O assistente não pode decidir sobre direitos do cidadão.",
      "As fontes oficiais mudam e precisam ser atualizadas."],
    pontosEsperados: ["RAG sobre fontes oficiais versionadas, com citação da fonte",
      "Guardrails: escopo, recusa fora do tema e passagem para humano",
      "LGPD: minimização, retenção e não treinar com dados do cidadão",
      "Avaliação contínua: conjunto de testes, alucinação e satisfação",
      "Custos, monitoramento e governança do ciclo de vida do modelo"] },
  { id: "disc-contratacao-tic", titulo: "Contratação de solução de TIC sob fiscalização",
    area: "Governança de TI",
    cenario: "Um órgão estadual quer contratar uma plataforma de gestão documental. A área demandante pede compra direta da ferramenta que já conhece, sem estudo técnico preliminar, e o contrato anterior venceu sem plano de transição dos dados.",
    comando: "Analise o caso à luz da governança e das contratações de TIC, propondo o caminho correto da demanda à fiscalização do contrato.",
    restricoes: ["Há urgência real: o serviço atual pode parar.",
      "Os documentos têm valor legal e prazos de guarda."],
    pontosEsperados: ["Planejamento: ETP, análise de alternativas e termo de referência",
      "Requisitos de segurança, interoperabilidade e saída (lock-in)",
      "Critérios de aceite mensuráveis e fiscalização do contrato",
      "Transição e migração dos documentos com integridade",
      "Gestão de riscos e continuidade do serviço"] },
  { id: "disc-ransomware-backup", titulo: "Ransomware e recuperação de serviços",
    area: "Segurança da Informação",
    cenario: "Arquivos de um servidor de rede foram criptografados por ransomware numa sexta à noite. O backup existe, mas nunca foi testado, fica no mesmo domínio de rede e o plano de continuidade é um documento de cinco anos atrás.",
    comando: "Proponha a resposta ao incidente e a estratégia de backup e recuperação para os serviços essenciais voltarem com segurança.",
    restricoes: ["Não se sabe ainda a porta de entrada do ataque.",
      "Há serviços essenciais que precisam voltar em até 48 horas."],
    pontosEsperados: ["Contenção, preservação de evidências e comunicação do incidente",
      "Não pagar resgate como política; avaliar impacto e LGPD",
      "Backup 3-2-1, cópia imutável/offline e testes de restauração",
      "RTO/RPO por serviço e priorização da recuperação",
      "Correção da causa: patch, MFA, segmentação e treinamento"] },
]);

/**
 * Monta um treino discursivo cronometrado: tema (por id ou sorteado
 * pela semente), estrutura sugerida com minutos, rubrica e checklist.
 * A duração é ritmo de treino sugerido, não tempo oficial da prova.
 */
export function montarTreinoDiscursivo(opcoes = {}) {
  const { semente = "discursiva-tce", temaId, duracaoMinutos = 60 } = opcoes;
  const tema = TEMAS_DISCURSIVA_TCE.find((t) => t.id === temaId)
    ?? TEMAS_DISCURSIVA_TCE[hashTexto(semente) % TEMAS_DISCURSIVA_TCE.length];
  const partes = [
    { parte: "Leitura e diagnóstico", fracao: 0.15,
      orientacao: "Sublinhar contexto, problema, restrições e comando. Nomear o problema em uma frase." },
    { parte: "Esboço", fracao: 0.15,
      orientacao: "Tópicos da resposta na ordem: diagnóstico, fundamento, proposta, riscos, implantação." },
    { parte: "Redação", fracao: 0.55,
      orientacao: "Escrever seguindo o esboço, um assunto por parágrafo, sem voltar para reescrever o começo." },
    { parte: "Revisão", fracao: 0.15,
      orientacao: "Conferir o checklist, cortar rodeio e corrigir português." },
  ];
  let usados = 0;
  const estruturaSugerida = partes.map((p, i) => {
    const minutos = i === partes.length - 1
      ? duracaoMinutos - usados
      : Math.max(1, Math.round(duracaoMinutos * p.fracao));
    usados += minutos;
    return { parte: p.parte, minutos, orientacao: p.orientacao };
  });
  return {
    id: `treino-${tema.id}-${hashTexto(semente).toString(36)}`,
    tipo: "treino-discursivo-tce",
    semente,
    tema,
    duracaoMinutos,
    cronometro: { duracaoSegundos: duracaoMinutos * 60, duracaoMinutos,
      fonte: "ritmo de treino sugerido (não é o tempo oficial da prova)" },
    estruturaSugerida,
    rubrica: RUBRICA_DISCURSIVA,
    niveis: NIVEIS_RUBRICA,
    checklist: CHECKLIST_DISCURSIVA,
  };
}

/** Métricas simples do texto (heurística de treino, não correção). */
export function metricasTexto(texto = "") {
  const limpo = String(texto ?? "").trim();
  const palavras = limpo ? limpo.split(/\s+/).filter(Boolean).length : 0;
  const paragrafos = limpo ? limpo.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
  const frases = limpo ? limpo.split(/[.!?…]+/).filter((f) => f.trim()).length : 0;
  return {
    caracteres: limpo.length,
    palavras,
    paragrafos,
    frases,
    mediaPalavrasPorFrase: frases ? arred1(palavras / frases) : 0,
  };
}

/**
 * Autoavaliação estruturada de um treino discursivo.
 *
 * @param {object} entrada
 * @param {string} [entrada.temaId] tema de TEMAS_DISCURSIVA_TCE
 * @param {string} [entrada.texto] resposta escrita
 * @param {object} [entrada.notas] { criterioId: 0..4 } pela rubrica;
 *   critério sem nota conta 0 e aparece em `avisos`
 * @param {object} [entrada.checklist] { itemId: true/false }
 * @param {number} [entrada.tempoSegundos] tempo gasto no treino
 * @param {*} [entrada.agora] injetável para testes
 * @returns registro pronto para estado.discursivas, com nota percentual
 *   de TREINO (autoavaliação), desempenho por critério, pontos fortes/
 *   fracos, próximos passos e métricas do texto.
 */
export function avaliarDiscursiva(entrada = {}) {
  const { temaId, texto = "", notas = {}, checklist = {},
    tempoSegundos, agora } = entrada;
  const tema = TEMAS_DISCURSIVA_TCE.find((t) => t.id === temaId) ?? null;
  const avisos = ["Autoavaliação de treino pela rubrica do Covil Dev: não é nota oficial nem espelho da FCC."];

  const porCriterio = RUBRICA_DISCURSIVA.map((c) => {
    const bruto = notas?.[c.id];
    const avaliado = typeof bruto === "number" && !Number.isNaN(bruto);
    if (!avaliado) avisos.push(`Critério "${c.criterio}" sem autoavaliação: contado como 0.`);
    const nota = avaliado ? Math.min(4, Math.max(0, bruto)) : 0;
    const nivel = NIVEIS_RUBRICA[Math.round(nota)];
    return {
      id: c.id, criterio: c.criterio, peso: c.peso, nota,
      nivel: nivel.rotulo, avaliado,
      pontos: arred1((c.peso * nota) / 4), pontosMaximos: c.peso,
      proximoPasso: c.proximoPasso,
    };
  });
  const notaPercentual = arred1(porCriterio.reduce((s, c) => s + c.pontos, 0));

  const checklistResultado = CHECKLIST_DISCURSIVA.map((item) => ({
    ...item, feito: Boolean(checklist?.[item.id]),
  }));
  const metricas = metricasTexto(texto);
  if (metricas.palavras > 0 && metricas.paragrafos < 3) {
    avisos.push("Texto com menos de 3 parágrafos: estudo de caso pede introdução, desenvolvimento e conclusão separados.");
  }
  if (metricas.mediaPalavrasPorFrase > 35) {
    avisos.push("Frases muito longas em média: redação oficial pede frases curtas e claras.");
  }

  const ordenados = [...porCriterio].sort((a, b) => b.nota - a.nota || b.peso - a.peso);
  const pontosFortes = ordenados.filter((c) => c.nota >= 3)
    .map((c) => `${c.criterio} (${c.nivel})`);
  const fracos = [...porCriterio].filter((c) => c.nota <= 1.5)
    .sort((a, b) => b.peso - a.peso);
  const criadaEm = agora !== undefined
    ? new Date(paraMs(agora)).toISOString() : null;

  return {
    id: `disc-${hashTexto(`${temaId ?? "livre"}:${texto}:${criadaEm ?? ""}`).toString(36)}`,
    tipo: "discursiva-tce",
    temaId: tema?.id ?? temaId ?? null,
    titulo: tema?.titulo ?? "Estudo de caso (tema livre)",
    area: tema?.area ?? null,
    criadaEm,
    texto,
    tempoSegundos: tempoSegundos ?? null,
    notas: Object.fromEntries(porCriterio.map((c) => [c.id, c.nota])),
    checklist: Object.fromEntries(checklistResultado.map((i) => [i.id, i.feito])),
    checklistFeitos: checklistResultado.filter((i) => i.feito).length,
    checklistTotal: checklistResultado.length,
    notaPercentual,
    porCriterio,
    pontosFortes,
    pontosFracos: fracos.map((c) => `${c.criterio} (${c.nivel}, peso ${c.peso})`),
    proximosPassos: fracos.map((c) => c.proximoPasso),
    pontosEsperados: tema?.pontosEsperados ?? [],
    metricasTexto: metricas,
    autoavaliacao: true,
    avisos,
  };
}
