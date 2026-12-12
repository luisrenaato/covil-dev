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
  const desenvolvimento = Math.min(1, texto.trim().length / 220);
  const nota = Math.round((cobertura * 0.75 + desenvolvimento * 0.25) * 100);
  const veredito = nota >= 80 ? "Mandou bem, conceito fechado."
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

// Monta a atividade do tópico a partir dos exercícios existentes. Quando o
// tópico pede código, a primeira questão vira código manual de verdade,
// reaproveitando um desafio da Prática do mesmo tema/linguagem.
export function gerarAtividade(topico, exercicios, desafios) {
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
