// Exercícios específicos por tópico, versionados em data/exercicios.json
// (3-4 por tópico, 151 tópicos, gerados por scripts/gerar-exercicios.py
// a partir do título e dos subtópicos reais de cada tópico).
let cache = null;

export async function carregarExercicios() {
  if (cache) return cache;
  try {
    const resposta = await fetch("data/exercicios.json");
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const dados = await resposta.json();
    cache = dados.exercicios ?? {};
  } catch {
    return {}; // falha não fica em cache: próxima abertura tenta de novo
  }
  return cache;
}

export function exerciciosDoTopico(topico, mapa) {
  return mapa?.[topico.id] ?? [];
}
