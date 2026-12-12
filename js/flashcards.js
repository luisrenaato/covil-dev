// Flashcards estilo Anki: 2 cards ATÔMICOS por tópico JÁ ESTUDADO +
// cards próprios. Cada card cobra UM subtópico só (frente e verso), não a
// lista inteira da aula — verso com tudo não testa memória de nada.
// Card de tópico não estudado não entra na fila (nada de 302 no primeiro
// acesso) e card novo tem limite diário. Repetição espaçada com
// facilidade por card (estilo SM-2 simplificado): errou volta hoje e
// conta lapso; difícil encurta e baixa a facilidade; bom multiplica o
// intervalo pela facilidade; fácil multiplica mais e sobe a facilidade.
// Datas no fuso LOCAL: à noite no Brasil o "dia" não vira antes da
// meia-noite (toISOString é UTC e virava às 21h).
import { DEFINICOES_BASE } from "./definicoes-base.js?v=20261212bm";
import { DEFINICOES_FACULDADE_TCE } from "./definicoes-faculdade-tce.js?v=20261212bm";

export const LIMITE_NOVOS_DIA = 10;

// Definições autorais por subtópico (chave em minúsculas): o verso do
// card traz a definição curta + exemplo-modelo pra conferir de verdade,
// não só critérios de autoavaliação.
const DEFINICOES = { ...DEFINICOES_BASE, ...DEFINICOES_FACULDADE_TCE };
export function definicaoDe(subtitulo) {
  return DEFINICOES[String(subtitulo ?? "").trim().toLowerCase()] ?? null;
}

function dataLocalISO(data = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}`;
}
const hojeISO = () => dataLocalISO();

function subtopicos(t) {
  return String(t.estudar ?? "").split(/[;\n]/)
    .flatMap((parte) => parte.split(/,(?![^()]*\))/))
    .map((s) => s.trim().replace(/\.$/, ""))
    .filter((s) => s.length >= 3 && s.length <= 110);
}

// Verso atômico: definição curta autoral do subtópico + exemplo-modelo
// (definicoes-*.js) e, em seguida, como conferir a própria resposta.
// Se algum subtópico futuro não tiver definição cadastrada, cai nos
// critérios de conferência sem inventar definição.
function versoAtomico(t, subtitulo) {
  const definicao = definicaoDe(subtitulo);
  const cabeca = definicao
    ? `“${subtitulo}” — ${definicao}\n\n`
    : `“${subtitulo}” — subtópico de ${t.titulo} (${t.area}).\n\n`;
  return cabeca
    + "Confira sua resposta: 1) definiu com suas palavras, sem só repetir o nome? "
    + "2) deu um exemplo concreto? 3) citou um erro comum ou o contraste com o conceito vizinho?\n"
    + "Se faltou algum dos três, marca Difícil ou Errei — é isso que faz o card voltar na hora certa.";
}

// Um tópico conta como estudado se foi concluído, está em estudo/revisão,
// tem confiança marcada ou alguma questão da atividade respondida.
export function topicoEstudado(estado, topicoId) {
  const s = estado?.topicos?.[topicoId];
  if (!s) return false;
  if (s.feito || ["Estudando", "Concluído", "Revisar"].includes(s.status)) return true;
  if ((s.confianca ?? 0) > 0) return true;
  return Object.values(s.atividade ?? {}).some((r) => r?.nota != null);
}

export function gerarCards(topicos) {
  const cards = [];
  for (const t of topicos) {
    const subs = [...new Set(subtopicos(t))];
    const primeiro = subs[0] ?? t.titulo;
    const segundo = subs[1] ?? null;
    cards.push({
      id: `card-${t.id}-a`, bloco: t.bloco, topicoId: t.id,
      frente: `Em “${t.titulo}”, explique: ${primeiro}. Definição com suas palavras + um exemplo.`,
      verso: versoAtomico(t, primeiro),
    });
    cards.push({
      id: `card-${t.id}-b`, bloco: t.bloco, topicoId: t.id,
      frente: segundo
        ? `Sem olhar: o que é “${segundo}” dentro de ${t.titulo}? E qual erro comum envolve isso?`
        : `Sem olhar: qual erro comum acontece em “${primeiro}” (${t.titulo}) e como evitar?`,
      verso: versoAtomico(t, segundo ?? primeiro),
    });
  }
  return cards;
}

// Cards que podem aparecer: próprios, já revisados alguma vez, ou de
// tópico já estudado. O resto fica travado até estudar a aula.
export function cardsLiberados(cards, estado) {
  return cards.filter((c) => !c.topicoId
    || estado.flashcards?.[c.id]
    || topicoEstudado(estado, c.topicoId));
}

export function filaDoDia(cards, estado, limiteNovos = LIMITE_NOVOS_DIA) {
  const hoje = hojeISO();
  const liberados = cardsLiberados(cards, estado);
  // Revisões vencidas primeiro as mais atrasadas (e, no empate, as que
  // mais deram lapso): é onde a memória está vazando.
  const revisoes = liberados.filter((c) => {
    const s = estado.flashcards[c.id];
    return s && (!s.proximaRevisao || s.proximaRevisao <= hoje);
  }).sort((a, b) => {
    const sa = estado.flashcards[a.id], sb = estado.flashcards[b.id];
    return String(sa.proximaRevisao ?? "").localeCompare(String(sb.proximaRevisao ?? ""))
      || (sb.lapsos ?? 0) - (sa.lapsos ?? 0);
  });
  // Novos de hoje: só até completar o limite, descontando os já
  // introduzidos hoje (avaliar() grava introduzidoEm).
  const introduzidosHoje = Object.values(estado.flashcards ?? {})
    .filter((s) => s?.introduzidoEm === hoje).length;
  const vagas = Math.max(0, limiteNovos - introduzidosHoje);
  const novos = liberados.filter((c) => !estado.flashcards[c.id]).slice(0, vagas);
  return [...revisoes, ...novos];
}

export function avaliar(estado, cardId, nota) {
  // nota: "errei" | "dificil" | "bom" | "facil"
  const atual = estado.flashcards[cardId] || { intervalo: 0, revisoes: 0 };
  const facilidadeAtual = atual.facilidade ?? 2.5;
  const anterior = atual.intervalo ?? 0;
  let dias, facilidade = facilidadeAtual, lapsos = atual.lapsos ?? 0;
  if (nota === "errei") {
    dias = 0; lapsos += 1;
    facilidade = Math.max(1.3, facilidadeAtual - 0.2);
  } else if (nota === "dificil") {
    dias = Math.max(1, Math.round(anterior * 1.2) || 1);
    facilidade = Math.max(1.3, facilidadeAtual - 0.15);
  } else if (nota === "bom") {
    dias = anterior < 1 ? 3 : Math.round(anterior * facilidadeAtual);
  } else {
    dias = anterior < 1 ? 7 : Math.round(anterior * facilidadeAtual * 1.3);
    facilidade = Math.min(2.8, facilidadeAtual + 0.15);
  }
  dias = Math.min(dias, 180);
  const proxima = new Date();
  proxima.setDate(proxima.getDate() + dias);
  estado.flashcards[cardId] = {
    intervalo: dias,
    proximaRevisao: dataLocalISO(proxima),
    revisoes: atual.revisoes + 1,
    introduzidoEm: atual.introduzidoEm ?? hojeISO(),
    ultimaRevisao: hojeISO(),
    facilidade: Math.round(facilidade * 100) / 100,
    lapsos,
  };
  return dias;
}
