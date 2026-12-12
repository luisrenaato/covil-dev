// Atividade dentro do app: questões do tópico respondidas e corrigidas aqui,
// sem lista pra fazer por fora. A correção é local e transparente: confere os
// conceitos-chave do gabarito na resposta e devolve feedback imediato; questão
// de código usa os desafios da Prática com testes de verdade quando a
// linguagem roda no navegador. No fim, o Caco avalia o nível no tópico a
// partir do desempenho e sugere a confiança, sempre mostrando o porquê.

const normalizar = (s) => String(s ?? "").toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Conceitos-chave: termos entre aspas no exercício/gabarito (subtópicos reais
// da planilha) e, se não houver, palavras fortes do gabarito.
export function conceitosChave(exercicio) {
  const texto = `${exercicio.texto} ${exercicio.gabarito}`;
  const citados = [...texto.matchAll(/[“"]([^”"]{3,40})[”"]/g)].map((m) => m[1].trim());
  const unicos = [...new Set(citados.map((c) => c.toLowerCase()))]
    .filter((c) => c.split(" ").length <= 4).slice(0, 5);
  if (unicos.length) return unicos;
  const vazias = new Set(["para", "como", "isso", "esse", "essa", "este", "esta", "você", "voce",
    "está", "esta", "certo", "seja", "também", "tambem", "quando", "onde", "sobre", "entre"]);
  const palavras = normalizar(exercicio.gabarito).match(/[a-z]{5,}/g) ?? [];
  return [...new Set(palavras.filter((p) => !vazias.has(p)))].slice(0, 5);
}

// Corrige uma resposta escrita: nota 0-100 pela cobertura dos conceitos e
// pelo desenvolvimento da resposta. Não finge ser um professor: o feedback
// mostra o que faltou e libera o gabarito pra comparar.
export function corrigirResposta(exercicio, resposta) {
  const texto = normalizar(resposta);
  const conceitos = conceitosChave(exercicio);
  const presentes = conceitos.filter((c) => texto.includes(normalizar(c)));
  const faltando = conceitos.filter((c) => !texto.includes(normalizar(c)));
  const cobertura = conceitos.length ? presentes.length / conceitos.length : 0;
  const palavras = texto.trim().split(/\s+/).filter(Boolean).length;
  const frases = texto.split(/[.!?;]/).filter((f) => f.trim().length >= 12).length;
  // Listar palavra-chave não é explicar: resposta curta ou sem frase
  // completa tem a cobertura cortada, mesmo citando todos os termos.
  const soLista = palavras < 18 || frases === 0;
  const desenvolvimento = Math.min(1, (palavras / 45) * 0.7 + Math.min(1, frases / 2) * 0.3);
  const nota = Math.round(((soLista ? cobertura * 0.35 : cobertura) * 0.75
    + desenvolvimento * 0.25) * 100);
  const veredito = soLista && presentes.length
    ? "Você citou os termos, mas não explicou: escreve em frases, com um exemplo."
    : nota >= 80 ? "Mandou bem, conceito fechado."
    : nota >= 55 ? "Quase lá: a ideia está aí, falta amarrar os conceitos."
    : nota >= 30 ? "Parcial: você pegou parte, mas o núcleo ainda não veio."
    : "Ainda não: volta no material, olha a dica e tenta de novo.";
  return { nota, presentes, faltando, veredito };
}

const CODIGO_RE = /codar|código|codigo|implement|program|classe|função|funcao|algoritmo|busca|orden|pilha|fila|lista|recurs/i;
const TEMAS = [
  [/busca bin/i, "Busca"], [/busca/i, "Busca"], [/orden|sort/i, "Ordenação"],
  [/pilha|fila|estrutura/i, "Estruturas"], [/classe|poo|objeto|herança|heranca/i, "POO"],
  [/recurs/i, "Recursão"], [/string|texto/i, "Strings"], [/lista|array|vetor/i, "Listas"],
  [/laço|laco|repeti|loop|for\b|while/i, "Laços"], [/condicion|if\b|decisão|decisao/i, "Condicionais"],
  [/hash|mapa|dicion/i, "Hash"], [/lógica|logica/i, "Lógica"],
];


/* ---------- questões objetivas verificáveis ----------
   Geradas dos subtópicos reais da aula: a alternativa certa é um
   subtópico dela e as erradas são subtópicos de OUTRAS aulas do mesmo
   bloco (de preferência da mesma área). Correção exata, sem palavra-chave:
   acertou ou errou, com gabarito comentado. No TCE, entra no formato
   FCC (5 alternativas, uma correta). */
function subtitulosDe(topico) {
  return String(topico?.estudar ?? "").split(/[;\n]/)
    .flatMap((parte) => parte.split(/,(?![^()]*\))/))
    .map((x) => x.trim().replace(/\.$/, ""))
    .filter((x) => x.length >= 4 && x.length <= 90);
}
// Embaralhamento determinístico: mesma aula, mesmas alternativas na
// mesma ordem em todo aparelho/recarregamento.
function embaralharDeterministico(itens, sementeTexto) {
  let semente = [...sementeTexto].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const lista = [...itens];
  for (let i = lista.length - 1; i > 0; i--) {
    semente = (semente * 1103515245 + 12345) >>> 0;
    const j = semente % (i + 1);
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}
export function gerarObjetivas(topico, todosTopicos = [], quantidade = 2) {
  const proprios = [...new Set(subtitulosDe(topico))];
  if (proprios.length < 2 || !todosTopicos.length) return [];
  const outros = todosTopicos.filter((t) => t.id !== topico.id && t.bloco === topico.bloco);
  const daArea = outros.filter((t) => t.area === topico.area);
  const pool = [...new Set([...daArea, ...outros].flatMap(subtitulosDe))]
    .filter((x) => !proprios.some((p) => normalizar(p) === normalizar(x)));
  if (pool.length < 3) return [];
  const nAlt = topico.bloco === "tce" ? 5 : 4;
  const questoes = [];
  const certa1 = proprios[0];
  const erradas1 = embaralharDeterministico(pool, `${topico.id}-a`).slice(0, nAlt - 1);
  questoes.push({
    formato: "objetiva",
    tipo: topico.bloco === "tce" ? "Objetiva estilo FCC" : "Objetiva",
    enunciado: `Qual dos itens abaixo faz parte de “${topico.titulo}” (${topico.area})?`,
    alternativas: embaralharDeterministico([certa1, ...erradas1], `${topico.id}-alt-a`),
    correta: certa1,
    dica: "Volta na lista de subtópicos da aula e elimina o que é de outra matéria.",
    gabarito: `“${certa1}” é subtópico de ${topico.titulo}. As outras alternativas são de outras aulas do bloco.`,
  });
  if (quantidade > 1 && proprios.length >= nAlt - 1) {
    const intruso = embaralharDeterministico(pool, `${topico.id}-b`)[0];
    const daAula = embaralharDeterministico(proprios, `${topico.id}-proprios`)
      .slice(0, nAlt - 1);
    questoes.push({
      formato: "objetiva",
      tipo: topico.bloco === "tce" ? "Objetiva estilo FCC" : "Objetiva",
      enunciado: `Assinale a alternativa que NÃO faz parte de “${topico.titulo}”:`,
      alternativas: embaralharDeterministico([...daAula, intruso], `${topico.id}-alt-b`),
      correta: intruso,
      dica: "Quatro alternativas estão na lista de subtópicos da aula; uma veio de fora.",
      gabarito: `“${intruso}” não é subtópico de ${topico.titulo}; as demais são.`,
    });
  }
  return questoes.slice(0, quantidade);
}
export function corrigirObjetiva(questao, escolha) {
  const acertou = normalizar(escolha) === normalizar(questao.correta);
  return {
    nota: acertou ? 100 : 0,
    veredito: acertou ? "Certa. Gabarito fechado, sem interpretação."
      : `Errada. A correta era: ${questao.correta}.`,
    faltando: [], detalhe: questao.gabarito,
  };
}

// Monta a atividade do tópico a partir dos exercícios existentes. Quando o
// tópico pede código, a primeira questão vira código manual de verdade,
// reaproveitando um desafio da Prática do mesmo tema/linguagem.
export function gerarAtividade(topico, exercicios, desafios, todosTopicos = []) {
  const questoes = exercicios.map((ex, i) => ({
    indice: i, tipo: ex.tipo ?? "Questão", enunciado: ex.texto,
    dica: ex.dica ?? "", gabarito: ex.gabarito, formato: "texto", exercicio: ex,
  }));
  const pedeCodigo = CODIGO_RE.test(`${topico.area} ${topico.titulo} ${topico.estudar}`) &&
    !/português|matemática|legislação|história|geografia/i.test(topico.area);
  if (pedeCodigo && questoes.length) {
    const alvo = `${topico.area} ${topico.titulo} ${topico.estudar}`;
    const tema = TEMAS.find(([re]) => re.test(alvo))?.[1];
    const linguagem = /java(?!script)/i.test(alvo) ? "Java"
      : /python/i.test(alvo) ? "Python" : "JavaScript";
    const desafio = desafios.find((d) => d.tema === tema && d.linguagem === linguagem)
      ?? desafios.find((d) => d.tema === tema)
      ?? desafios.find((d) => d.linguagem === linguagem);
    if (desafio) {
      questoes[0] = {
        ...questoes[0], formato: "codigo", desafio,
        tipo: `Código manual · ${desafio.linguagem}`,
        enunciado: `${desafio.titulo}. ${desafio.enunciado}`,
      };
    }
  }
  // Objetivas no fim, com índices novos (não mexem no progresso salvo
  // das questões escritas/código, que mantêm os índices 0..3).
  for (const objetiva of gerarObjetivas(topico, todosTopicos))
    questoes.push({ ...objetiva, indice: questoes.length,
      exercicio: { texto: objetiva.enunciado, gabarito: objetiva.gabarito } });
  return questoes;
}

// O Caco avalia o nível no tópico pelo desempenho na atividade e sugere a
// confiança 0-10, com o porquê em texto. Quem decide é a pessoa.
export function avaliarNivel(notas, confiancaAtual) {
  const respondidas = notas.filter((n) => typeof n === "number");
  if (!respondidas.length) return null;
  const media = Math.round(respondidas.reduce((a, b) => a + b, 0) / respondidas.length);
  const sugerida = Math.max(0, Math.min(10, Math.round(media / 10)));
  const statusSugerido = sugerida >= 8 ? "Concluído" : sugerida >= 5 ? "Estudando" : "Revisar";
  const detalhe = respondidas.map((n, i) => `questão ${i + 1}: ${n}/100`).join(", ");
  const porque = `Na atividade você fez média ${media}/100 (${detalhe}). ` +
    (sugerida > confiancaAtual
      ? `Isso é mais do que sua confiança atual (${confiancaAtual}/10) sugere, dá pra subir pra ${sugerida}/10.`
      : sugerida < confiancaAtual
        ? `Isso está abaixo da sua confiança atual (${confiancaAtual}/10); o honesto é baixar pra ${sugerida}/10 e revisar o que faltou.`
        : `Bate com sua confiança atual (${confiancaAtual}/10), mantém.`);
  return { media, sugerida, statusSugerido, porque, respondidas: respondidas.length };
}
