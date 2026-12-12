// Dados: carrega os tópicos reais de data/*.json (151 tópicos).
// Cada arquivo é a exportação de uma aba da planilha original:
// 3 linhas de cabeçalho e depois uma linha por tópico.
export const BLOCOS = [
  { id: "base", nome: "Base 2026", arquivo: "data/base-2026.json" },
  { id: "faculdade", nome: "Faculdade 2027", arquivo: "data/faculdade-2027.json" },
  { id: "tce", nome: "TCE-GO 2026", arquivo: "data/tce-go-2026.json" },
];

function celula(valor) {
  // Célula pode ser texto simples ou {texto, link}.
  if (valor && typeof valor === "object") return valor;
  return { texto: valor ?? "", link: null };
}

async function buscarJson(arquivo) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), 10000);
  try {
    const resposta = await fetch(arquivo, { signal: controle.signal });
    if (!resposta.ok) throw new Error(`${arquivo}: HTTP ${resposta.status}`);
    return await resposta.json();
  } finally { clearTimeout(limite); }
}

export async function carregarTopicos() {
  const topicos = [];
  const todos = await Promise.all(BLOCOS.map((b) => buscarJson(b.arquivo)));
  BLOCOS.forEach((bloco, indiceBloco) => {
    const dados = todos[indiceBloco];
    dados.linhas.slice(3).forEach((linha, i) => {
      const [area, ordem, titulo, estudar, video, material, doc, nivel, prioridade, , , porque] = linha;
      // Ignora linhas de resumo no fim da planilha (sem ordem numérica).
      if (!titulo || ordem === null || ordem === "" || Number.isNaN(Number(ordem))) return;
      topicos.push({
        id: `${bloco.id}-${i + 1}`,
        bloco: bloco.id,
        area: String(area ?? ""),
        ordem: Number(ordem) || i + 1,
        titulo: String(titulo),
        estudar: String(estudar ?? ""),
        video: celula(video),
        material: celula(material),
        doc: celula(doc),
        nivel: String(nivel ?? ""),
        prioridade: String(prioridade ?? ""),
        porque: String(porque ?? ""),
      });
    });
  });
  return topicos;
}
