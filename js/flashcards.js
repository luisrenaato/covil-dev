// Flashcards estilo Anki: 2 cards por tópico + cards próprios.
// Repetição espaçada simples: errou volta hoje; difícil 1d, bom 3d→7d→15d, fácil 7d→30d.
export function gerarCards(topicos) {
  const cards = [];
  for (const t of topicos) {
    cards.push({
      id: `card-${t.id}-a`, bloco: t.bloco,
      frente: `O que é e para que serve: ${t.titulo}?`,
      verso: t.estudar,
    });
    cards.push({
      id: `card-${t.id}-b`, bloco: t.bloco,
      frente: `Explique sem olhar, com um exemplo: ${t.titulo} (${t.area})`,
      verso: `${t.estudar}\n\nPor que esse recurso: ${t.porque}`,
    });
  }
  return cards;
}

export function filaDoDia(cards, estado) {
  const hoje = new Date().toISOString().slice(0, 10);
  return cards.filter((c) => {
    const s = estado.flashcards[c.id];
    return !s || !s.proximaRevisao || s.proximaRevisao <= hoje;
  });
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
  };
  return dias;
}
