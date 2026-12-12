// Exercícios específicos por tópico, versionados em data/exercicios.json
// (3-4 por tópico, 151 tópicos, gerados por scripts/gerar-exercicios.py
// a partir do título e dos subtópicos reais de cada tópico).
let cache = null;

export async function carregarExercicios() {
  if (cache) return cache;
  try {
    const resposta = await fetch("data/exercicios.json");
    const dados = await resposta.json();
    cache = dados.exercicios ?? {};
  } catch {
    cache = {};
  }
  return cache;
}

export function exerciciosDoTopico(topico, mapa) {
  return mapa?.[topico.id] ?? [];
}
