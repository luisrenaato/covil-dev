// Flashcards estilo Anki: 2 cards por tópico JÁ ESTUDADO + cards próprios.
// Card de tópico não estudado não entra na fila (nada de 302 no primeiro
// acesso) e card novo tem limite diário. Repetição espaçada simples:
// errou volta hoje; difícil 1d, bom 3d→7d→15d, fácil 7d→30d.
export const LIMITE_NOVOS_DIA = 10;

const hojeISO = () => new Date().toISOString().slice(0, 10);

function subtopicos(t) {
  return String(t.estudar ?? "").split(/[;\n]/).map((s) => s.trim())
    .filter((s) => s.length >= 3);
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
    const subs = subtopicos(t);
    cards.push({
      id: `card-${t.id}-a`, bloco: t.bloco, topicoId: t.id,
      frente: subs[0]
        ? `Em “${t.titulo}”, o que significa: ${subs[0]}?`
        : `O que é e para que serve: ${t.titulo}?`,
      verso: t.estudar,
    });
    cards.push({
      id: `card-${t.id}-b`, bloco: t.bloco, topicoId: t.id,
      frente: subs[1]
        ? `Sem olhar: explique “${subs[1]}” dentro de ${t.titulo}, com um exemplo.`
        : `Explique sem olhar, com um exemplo: ${t.titulo} (${t.area})`,
      verso: `${t.estudar}\n\nPor que esse recurso: ${t.porque}`,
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
  const revisoes = liberados.filter((c) => {
    const s = estado.flashcards[c.id];
    return s && (!s.proximaRevisao || s.proximaRevisao <= hoje);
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
  let dias;
  if (nota === "errei") dias = 0;
  else if (nota === "dificil") dias = 1;
  else if (nota === "bom") dias = atual.intervalo >= 7 ? 15 : atual.intervalo >= 3 ? 7 : 3;
  else dias = atual.intervalo >= 7 ? 30 : 7;
  const proxima = new Date();
  proxima.setDate(proxima.getDate() + dias);
  estado.flashcards[cardId] = {
    intervalo: dias,
    proximaRevisao: proxima.toISOString().slice(0, 10),
    revisoes: atual.revisoes + 1,
    introduzidoEm: atual.introduzidoEm ?? hojeISO(),
    ultimaRevisao: hojeISO(),
  };
  return dias;
}
