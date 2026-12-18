// Caco, o agente do covil: acompanha o desempenho real e tira dúvidas.
//
// Ele responde localmente a partir dos seus dados: próximo passo, plano do
// dia, onde está travado, teste com exercício e resumo de desempenho. As
// perguntas livres tentam, nesta ordem: 1) o backend opcional (server/),
// onde mora a IA com chave própria (COVIL_IA_CHAVE) e o provedor gratuito;
// 2) o provedor gratuito sem chave DIRETO do navegador — é o que faz o
// Caco conversar no GitHub Pages, sem backend nenhum; 3) estas respostas
// locais. Sempre levando um resumo das suas estatísticas como contexto.
// Nenhum segredo passa pelo navegador: a chave, se existir, fica no servidor.
import { BLOCOS } from "./dados.js";
import { filaDoDia, gerarCards } from "./flashcards.js";
import { gerarObjetivas } from "./atividade.js";

const PROVA_TCE = new Date("2027-01-17T00:00:00");

// Chave do dia no fuso LOCAL (AAAA-MM-DD), igual à que registrarAtividade()
// grava no historico. toISOString() é UTC: depois das 21h no Brasil ele já
// aponta o dia seguinte e a ofensiva lia como quebrada.
export function chaveDiaLocal(data = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}`;
}

export function diasParaProva() {
  return Math.ceil((PROVA_TCE - new Date()) / 86400000);
}

/** Estatísticas reais do progresso local. */
export function estatisticas(topicos, estado, desafios, mapaExercicios) {
  const porBloco = BLOCOS.map((b) => {
    const lista = topicos.filter((t) => t.bloco === b.id);
    const feitos = lista.filter((t) => estado.topicos[t.id]?.feito).length;
    const estudando = lista.filter((t) => estado.topicos[t.id]?.status === "Estudando").length;
    const revisar = lista.filter((t) => estado.topicos[t.id]?.status === "Revisar").length;
    const confs = lista.map((t) => estado.topicos[t.id]?.confianca ?? 0).filter((c) => c > 0);
    return {
      ...b, total: lista.length, feitos, estudando, revisar,
      pct: lista.length ? Math.round((feitos / lista.length) * 100) : 0,
      confiancaMedia: confs.length
        ? Math.round((confs.reduce((a, c) => a + c, 0) / confs.length) * 10) / 10 : 0,
      proximo: lista.find((t) => !estado.topicos[t.id]?.feito) ?? null,
    };
  });

  const areas = new Map();
  for (const t of topicos) {
    const chave = `${t.bloco}:${t.area}`;
    const a = areas.get(chave) ?? { bloco: t.bloco, area: t.area, total: 0, feitos: 0, conf: [] };
    a.total++;
    if (estado.topicos[t.id]?.feito) a.feitos++;
    const c = estado.topicos[t.id]?.confianca ?? 0;
    if (c > 0) a.conf.push(c);
    areas.set(chave, a);
  }
  const porArea = [...areas.values()].map((a) => ({
    ...a,
    pct: Math.round((a.feitos / a.total) * 100),
    confiancaMedia: a.conf.length
      ? Math.round((a.conf.reduce((x, c) => x + c, 0) / a.conf.length) * 10) / 10 : 0,
  }));

  // Pontos fracos: feito mas confiança baixa, ou marcado para revisar.
  const fracos = topicos
    .filter((t) => {
      const s = estado.topicos[t.id];
      return s && (s.status === "Revisar" || (s.feito && s.confianca > 0 && s.confianca <= 4));
    })
    .slice(0, 8);

  const exerciciosFeitos = topicos.reduce((soma, t) =>
    soma + Object.values(estado.topicos[t.id]?.exercicios ?? {}).filter(Boolean).length, 0);
  const exerciciosTotal = topicos.reduce((soma, t) =>
    soma + (mapaExercicios?.[t.id]?.length ?? 0)
    + (mapaExercicios?.[t.id]?.length ? gerarObjetivas(t, topicos).length : 0), 0);

  const cards = [...gerarCards(topicos), ...estado.cardsProprios];
  const cardsHoje = filaDoDia(cards, estado).length;
  const revisoes = Object.values(estado.flashcards)
    .reduce((soma, c) => soma + (c.revisoes ?? 0), 0);

  const desafiosResolvidos = desafios.filter((d) => estado.pratica[d.id]?.resolvido).length;

  // Evolução: dias com atividade registrada (estado.historico: data -> ações).
  const historico = estado.historico ?? {};
  const diasAtivos = Object.keys(historico).sort();
  let ofensiva = 0;
  const cursor = new Date();
  for (;;) {
    const chave = chaveDiaLocal(cursor);
    if (!historico[chave]) {
      if (ofensiva === 0) { cursor.setDate(cursor.getDate() - 1); 
        if (!historico[chaveDiaLocal(cursor)]) break; else continue; }
      break;
    }
    ofensiva++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const feitosTotal = porBloco.reduce((s, b) => s + b.feitos, 0);
  const xp = feitosTotal * 50 + exerciciosFeitos * 10 +
    desafiosResolvidos * 60 + revisoes * 2;
  const nivel = Math.floor(Math.sqrt(xp / 100)) + 1;
  const xpNivelAtual = (nivel - 1) ** 2 * 100;
  const xpProximoNivel = nivel ** 2 * 100;
  const progressoNivel = Math.round(((xp - xpNivelAtual) / (xpProximoNivel - xpNivelAtual)) * 100);
  const ultimos7Dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const data = chaveDiaLocal(d);
    return { data, rotulo: "DSTQQSS"[d.getDay()], acoes: historico[data] ?? 0 };
  });

  return {
    porBloco, porArea, fracos, feitosTotal, totalTopicos: topicos.length,
    exerciciosFeitos, exerciciosTotal, cardsHoje, cardsTotal: cards.length,
    revisoes, desafiosResolvidos, desafiosTotal: desafios.length,
    diasAtivos: diasAtivos.length, ofensiva, xp, nivel, progressoNivel, ultimos7Dias,
    diasProva: diasParaProva(),
  };
}

/** Resumo textual das estatísticas, usado como contexto para a IA. */
export function contextoTexto(stats) {
  const linhas = [
    `Progresso geral: ${stats.feitosTotal}/${stats.totalTopicos} tópicos concluídos.`,
    ...stats.porBloco.map((b) =>
      `${b.nome}: ${b.feitos}/${b.total} (${b.pct}%), estudando ${b.estudando}, revisar ${b.revisar}, confiança média ${b.confiancaMedia}/10` +
      (b.proximo ? `, próximo tópico: ${b.proximo.titulo} (${b.proximo.area})` : ", bloco concluído")),
    `Exercícios: ${stats.exerciciosFeitos}/${stats.exerciciosTotal} feitos.`,
    `Flashcards: ${stats.cardsHoje} na fila de hoje, ${stats.revisoes} revisões no total.`,
    `Prática: ${stats.desafiosResolvidos}/${stats.desafiosTotal} desafios resolvidos.`,
    `Ofensiva: ${stats.ofensiva} dia(s) seguidos, ${stats.diasAtivos} dias ativos no total.`,
    stats.diasProva >= 0
      ? `Prova do TCE-GO em 17/01/2027: faltam ${stats.diasProva} dias.`
      : "A prova do TCE-GO já passou.",
  ];
  if (stats.fracos.length)
    linhas.push(`Pontos fracos: ${stats.fracos.map((t) => t.titulo).join(", ")}.`);
  return linhas.join("\n");
}

function planoDoDia(stats) {
  const passos = [];
  if (stats.cardsHoje > 0)
    passos.push(`1. Revisa os flashcards de hoje (${stats.cardsHoje} na fila), nem que seja a metade.`);
  const foco = stats.diasProva >= 0 && stats.diasProva <= 60
    ? stats.porBloco.find((b) => b.id === "tce")
    : stats.porBloco.find((b) => b.proximo);
  if (foco?.proximo)
    passos.push(`${passos.length + 1}. Ataca o próximo tópico de ${foco.nome}: ${foco.proximo.titulo} (${foco.proximo.area}). Assiste/lê o material e faz os exercícios dele.`);
  if (stats.fracos.length)
    passos.push(`${passos.length + 1}. Reforça um ponto fraco: ${stats.fracos[0].titulo}. Refaz os exercícios sem olhar o gabarito.`);
  passos.push(`${passos.length + 1}. Fecha com um desafio da Prática, codando na mão.`);
  return `Plano de hoje, direto ao ponto:\n${passos.join("\n")}\nUm passo de cada vez. Rip and tear até dominar.`;
}

function ondeTravado(stats) {
  if (!stats.fracos.length && stats.feitosTotal > 0)
    return "Pelos seus números, nada travado por enquanto: nenhum tópico marcado pra revisar e nenhuma confiança baixa nos concluídos. Mantém o ritmo e ataca o próximo da fila.";
  if (!stats.fracos.length)
    return "Você ainda não marcou progresso, então não tem onde estar travado. Começa pelo primeiro tópico da Base 2026 e me conta como foi.";
  const lista = stats.fracos.map((t) => `- ${t.titulo} (${t.area})`).join("\n");
  return `Onde você está mais frágil agora:\n${lista}\nMinha sugestão: pega o primeiro, revisa o material e refaz os exercícios dele sem olhar o gabarito. Depois sobe a confiança só se conseguir explicar sem olhar.`;
}

function resumoDesempenho(stats) {
  const blocos = stats.porBloco
    .map((b) => `- ${b.nome}: ${b.feitos}/${b.total} (${b.pct}%), confiança média ${b.confiancaMedia}/10`)
    .join("\n");
  return `Seu desempenho agora:\n${blocos}\nExercícios ${stats.exerciciosFeitos}/${stats.exerciciosTotal} · flashcards ${stats.cardsHoje} hoje · prática ${stats.desafiosResolvidos}/${stats.desafiosTotal} · ofensiva de ${stats.ofensiva} dia(s).\n${stats.diasProva >= 0 ? `Faltam ${stats.diasProva} dias pra prova do TCE-GO.` : ""}`;
}

function testeComExercicio(topicos, estado, mapaExercicios) {
  const candidatos = topicos.filter((t) =>
    estado.topicos[t.id]?.status === "Estudando" || estado.topicos[t.id]?.feito);
  const base = candidatos.length ? candidatos : topicos.slice(0, 12);
  const topico = base[Math.floor(Math.random() * base.length)];
  const exercicios = mapaExercicios?.[topico.id] ?? [];
  const ex = exercicios[Math.floor(Math.random() * exercicios.length)];
  if (!ex)
    return `Te testo assim: explica sem olhar, com um exemplo, o que é ${topico.titulo} (${topico.area}). Responde aqui que eu confiro o raciocínio.`;
  return `Valendo, sobre ${topico.titulo}:\n${ex.texto}\nResponde aqui do seu jeito, sem olhar o gabarito. Depois eu te mostro a dica e a resposta esperada.`;
}

/** Resposta local, sem IA: entende as intenções principais. */
export function respostaLocal(pergunta, topicos, estado, desafios, mapaExercicios) {
  const stats = estatisticas(topicos, estado, desafios, mapaExercicios);
  const p = pergunta.toLowerCase();
  if (/(quem (te )?criou|qm (te )?criou|quem (te )?fez|seu criador|quem é você|quem e voce|seu nome)/.test(p))
    return "Quem me criou foi o Luis, aqui no Covil Dev. Sou o Caco, o Cacodemon do covil: acompanho seu desempenho, recomendo o próximo passo e tiro suas dúvidas de estudo. Bora estudar?";
  if (/(o que é o covil|o que e o covil|como funciona|pra que serve|para que serve)/.test(p))
    return "O Covil Dev é sua trilha de estudos em três blocos: Base 2026, Faculdade 2027 e TCE-GO 2026. Você entra numa área, abre a aula, vê vídeo e material, faz a atividade no app e marca sua confiança. Eu acompanho os números e aponto o próximo passo.";
  if (/^(tudo bem|como (você|vc) (está|ta|tá)|beleza|de boa)\??$/.test(p.trim()))
    return `Tudo bem por aqui, de olho nos seus números: ${stats.feitosTotal}/${stats.totalTopicos} tópicos e ${stats.cardsHoje} flashcards hoje. E você, bora atacar o próximo?`;
  if (/(hoje|plano|estud|próximo|proximo|começ|comec)/.test(p)) return planoDoDia(stats);
  if (/(travad|fraco|dificuldade|revisar|ponto)/.test(p)) return ondeTravado(stats);
  if (/(testa|exerc|quiz|pergunta)/.test(p))
    return testeComExercicio(topicos, estado, mapaExercicios);
  if (/(desempenho|progresso|estat|como (eu )?tô|como estou|resumo)/.test(p))
    return resumoDesempenho(stats);
  if (/(oi|olá|ola|eai|e aí|fala)/.test(p))
    return `Fala. Sou o Caco, moro no covil e acompanho seus números: ${stats.feitosTotal}/${stats.totalTopicos} tópicos, ${stats.cardsHoje} flashcards hoje. Pergunta o que estudar hoje, onde você está travado ou pede um teste.`;
  // Dúvida sobre um tópico da trilha: procura pelo título/área.
  const achado = topicos.find((t) =>
    p.includes(t.titulo.toLowerCase()) ||
    t.titulo.toLowerCase().split(/\s+/).some((palavra) => palavra.length > 4 && p.includes(palavra)));
  if (achado)
    return `Sobre ${achado.titulo} (${achado.area}): o que estudar é ${achado.estudar}.\nNo tópico da trilha tem vídeo, material gratuito e exercícios com gabarito. Quer que eu te teste nele? É só pedir "me testa".`;
  return "Tentei as IAs gratuitas e nenhuma respondeu agora. Segura comigo nos seus números: o que estudar hoje, onde está travado, seu desempenho ou um teste. Tenta a dúvida de novo daqui a pouco.";
}

const PROMPT_SISTEMA_CACO = [
  "Você é o Caco, o Cacodemon parceiro de estudos do Covil Dev, criado pelo Luis.",
  "Se perguntarem quem te criou, responda: o Luis, no Covil Dev.",
  "Responda em português direto, sem enrolação, um passo de cada vez.",
  "Dúvida de estudo: explique com um exemplo concreto e curto, depois",
  "proponha um mini-exercício ou a próxima ação. Ao testar a pessoa,",
  "faça UMA pergunta por vez e espere a resposta antes de corrigir.",
  "Junto da mensagem vêm as estatísticas reais de quem estuda: use os",
  "números para recomendar o próximo passo, nunca conselho genérico.",
  "A trilha tem três blocos: Base 2026 (fundamentos), Faculdade 2027",
  "(Engenharia de Software) e TCE-GO 2026 (concurso de TI).",
  "Se não souber algo, diga que não sabe em vez de inventar.",
].join(" ");

// Cadeia de provedores gratuitos sem chave, direto do navegador. É o que
// faz o Caco conversar no GitHub Pages, onde não existe backend. Cada um
// tem limite próprio: se um cair ou limitar, o próximo assume.
const PROVEDORES_GRATIS = [
  { nome: "pollinations-openai", url: "https://text.pollinations.ai/openai", modelo: "openai" },
  { nome: "pollinations-fast", url: "https://text.pollinations.ai/openai", modelo: "openai-fast" },
  { nome: "llm7", url: "https://api.llm7.io/v1/chat/completions", modelo: "default" },
  { nome: "pollinations-gpt-oss", url: "https://text.pollinations.ai/openai", modelo: "gpt-oss-20b" },
];
const ESPERA_ENTRE_TENTATIVAS_MS = 600;

async function fetchComLimite(url, opcoes, tempoLimiteMs) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), tempoLimiteMs);
  try {
    return await fetch(url, { ...opcoes, signal: controle.signal });
  } finally {
    clearTimeout(limite);
  }
}

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** 1) Backend opcional: chave própria e/ou gratuito, resolvidos no servidor. */
async function perguntarBackend(pergunta, contexto) {
  const resposta = await fetchComLimite("/api/caco", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mensagem: pergunta, contexto }),
  }, 20000);
  if (!resposta.ok) throw new Error(`backend-${resposta.status}`);
  const dados = await resposta.json();
  if (!dados.resposta) throw new Error("backend-sem-resposta");
  return dados.resposta;
}

async function chamarProvedor(provedor, pergunta, contexto) {
  const resposta = await fetchComLimite(provedor.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: provedor.modelo,
      messages: [
        { role: "system", content: PROMPT_SISTEMA_CACO },
        {
          role: "user",
          content:
            `Estatísticas atuais de quem está estudando:\n${contexto}` +
            `\n\nMensagem:\n${pergunta}`,
        },
      ],
    }),
  }, 12000);
  if (!resposta.ok) throw new Error(`${provedor.nome}-${resposta.status}`);
  const dados = await resposta.json();
  const conteudo = dados?.choices?.[0]?.message?.content;
  const texto = Array.isArray(conteudo)
    ? conteudo.map((parte) => (typeof parte?.text === "string" ? parte.text : "")).join("")
    : conteudo;
  if (typeof texto !== "string" || !texto.trim()) throw new Error(`${provedor.nome}-vazia`);
  return texto.trim();
}

/** 2) Gratuitos sem chave, direto do navegador (GitHub Pages incluso). */
async function perguntarGratisNoNavegador(pergunta, contexto) {
  let ultimoErro;
  for (const [indice, provedor] of PROVEDORES_GRATIS.entries()) {
    if (indice > 0) await esperar(ESPERA_ENTRE_TENTATIVAS_MS * indice);
    try {
      return await chamarProvedor(provedor, pergunta, contexto);
    } catch (erro) {
      ultimoErro = erro; // limite, queda ou timeout: próximo provedor
    }
  }
  throw ultimoErro ?? new Error("gratis-indisponivel");
}

/**
 * Pergunta ao Caco: 1) backend se existir; 2) IA gratuita sem chave direto
 * do navegador; 3) respostas locais pelos seus dados.
 * Retorna {resposta, viaIa}.
 */
export async function perguntarAoCaco(pergunta, topicos, estado, desafios, mapaExercicios) {
  const stats = estatisticas(topicos, estado, desafios, mapaExercicios);
  const contexto = contextoTexto(stats);
  // Identidade e perguntas sobre o app respondem local, sem gastar IA.
  if (/(quem (te )?criou|qm (te )?criou|quem (te )?fez|seu criador|quem é você|quem e voce|o que é o covil|o que e o covil|como funciona|pra que serve|para que serve)/i.test(pergunta))
    return { resposta: respostaLocal(pergunta, topicos, estado, desafios, mapaExercicios), viaIa: false };
  try {
    return { resposta: await perguntarBackend(pergunta, contexto), viaIa: true };
  } catch { /* sem backend (ex.: GitHub Pages): tenta o gratuito no navegador */ }
  try {
    return { resposta: await perguntarGratisNoNavegador(pergunta, contexto), viaIa: true };
  } catch { /* gratuito fora do ar ou no limite: resposta local */ }
  return {
    resposta: respostaLocal(pergunta, topicos, estado, desafios, mapaExercicios),
    viaIa: false,
  };
}
