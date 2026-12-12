// Atividade dentro do app: questões do tópico respondidas e corrigidas aqui,
// sem lista pra fazer por fora. A correção é local e transparente: confere os
// conceitos-chave do gabarito na resposta e devolve feedback imediato; questão
// de código usa os desafios da Prática com testes de verdade quando a
// linguagem roda no navegador. No fim, o Caco avalia o nível no tópico a
// partir do desempenho e sugere a confiança, sempre mostrando o porquê.

import { objetivasAutorais } from "./banco-tce.js?v=20261212bm";
import { objetivasAutoraisExtra } from "./banco-tce-extra.js?v=20261212bm";
import { objetivasAutoraisExtra2 } from "./banco-tce-extra2.js?v=20261212bm";
import { objetivasConceitos } from "./banco-conceitos.js?v=20261212bm";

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
  const tokens = texto.match(/[a-z0-9]+/g) ?? [];
  const palavras = tokens.length;
  const unicas = new Set(tokens).size;
  // Repetir o mesmo termo não desenvolve nada: o que conta é vocabulário
  // distinto. "SOLID coesao SOLID coesao..." tem 2 palavras úteis, não 40.
  const palavrasUteis = unicas + Math.min(palavras - unicas, unicas * 0.5);
  const repeticao = palavras >= 12 && unicas / palavras < 0.45;
  const frases = texto.split(/[.!?;]/)
    .filter((f) => new Set(f.match(/[a-z0-9]+/g) ?? []).size >= 5).length;
  // Listar palavra-chave não é explicar: resposta curta ou sem frase
  // completa tem a cobertura cortada, mesmo citando todos os termos.
  const soLista = palavrasUteis < 18 || frases === 0;
  const desenvolvimento = Math.min(1, (palavrasUteis / 45) * 0.7 + Math.min(1, frases / 2) * 0.3);
  let nota = Math.round(((soLista ? cobertura * 0.35 : cobertura) * 0.75
    + desenvolvimento * 0.25) * 100);
  if (repeticao) nota = Math.min(nota, 35);
  const veredito = repeticao
    ? "Repetir os termos não explica: escreve com suas palavras, em frases, com um exemplo."
    : soLista && presentes.length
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
   Revisão do mapa da aula (não é questão autoral estilo FCC, e o rótulo
   diz isso): a certa é um subtópico dela e as erradas são subtópicos de
   aulas VIZINHAS da mesma área, com tamanho parecido — distrator de
   matéria distante seria óbvio demais e não revisaria nada. Correção
   exata, sem palavra-chave: acertou ou errou, com gabarito comentado
   dizendo de qual aula veio cada errada. No TCE são 5 alternativas,
   como no formato da prova, sem fingir que o enunciado é da FCC. */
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
const hashTexto = (texto) =>
  [...texto].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// Distratores plausíveis: subtópicos de outras aulas do bloco, pontuados
// por proximidade na trilha, mesma área e tamanho parecido com a certa.
// Item que contém a certa (ou é contido por ela) fica de fora pra não
// criar segunda alternativa defensável.
function distratores(topico, todosTopicos, certa, proprios, semente) {
  const iTopico = todosTopicos.findIndex((t) => t.id === topico.id);
  const certaNorm = normalizar(certa);
  const candidatos = [];
  todosTopicos.forEach((t, i) => {
    if (t.id === topico.id || t.bloco !== topico.bloco) return;
    for (const item of subtitulosDe(t)) {
      const norm = normalizar(item);
      if (proprios.some((p) => normalizar(p) === norm)) continue;
      if (norm.includes(certaNorm) || certaNorm.includes(norm)) continue;
      const pontos = (t.area === topico.area ? 100 : 0)
        - Math.abs(i - iTopico) * 2
        - Math.abs(item.length - certa.length) / 4
        + (hashTexto(`${semente}:${item}`) % 17); // desempate estável
      candidatos.push({ item, origem: t.titulo, area: t.area, pontos });
    }
  });
  const vistos = new Set();
  return candidatos
    .sort((a, b) => b.pontos - a.pontos)
    .filter((c) => !vistos.has(normalizar(c.item)) && vistos.add(normalizar(c.item)));
}

export function gerarObjetivas(topico, todosTopicos = [], quantidade = 2) {
  const proprios = [...new Set(subtitulosDe(topico))];
  if (proprios.length < 2 || !todosTopicos.length) return [];
  const nAlt = topico.bloco === "tce" ? 5 : 4;
  const tipo = topico.bloco === "tce"
    ? "Objetiva de revisão · 5 alternativas" : "Objetiva de revisão";
  const questoes = [];
  // A certa varia por aula (não é sempre o 1º subtópico, senão vira macete).
  const certa1 = proprios[hashTexto(`${topico.id}-certa`) % proprios.length];
  const erradas1 = distratores(topico, todosTopicos, certa1, proprios, `${topico.id}-a`)
    .slice(0, nAlt - 1);
  if (erradas1.length < nAlt - 1) return [];
  const enunciados = [
    `Você está revisando “${topico.titulo}” (${topico.area}). Qual item pertence a essa aula e deve entrar no seu resumo?`,
    `Numa revisão de ${topico.area}, qual subtópico é cobrado dentro de “${topico.titulo}”?`,
    `Antes de fechar “${topico.titulo}”, qual destes itens você precisa saber explicar?`,
  ];
  questoes.push({
    formato: "objetiva", tipo,
    enunciado: enunciados[hashTexto(topico.id) % enunciados.length],
    alternativas: embaralharDeterministico(
      [certa1, ...erradas1.map((e) => e.item)], `${topico.id}-alt-a`),
    correta: certa1,
    dica: "Elimina o que é de aula vizinha da mesma área: o item daqui é o que combina com o título desta aula.",
    gabarito: `“${certa1}” é subtópico de ${topico.titulo}. As erradas vieram de aulas vizinhas: `
      + erradas1.map((e) => `“${e.item}” (${e.origem})`).join("; ") + ".",
  });
  if (quantidade > 1 && proprios.length >= nAlt - 1) {
    const daAula = embaralharDeterministico(proprios, `${topico.id}-proprios`)
      .slice(0, nAlt - 1);
    const intruso = distratores(topico, todosTopicos, daAula[0], proprios, `${topico.id}-b`)[0];
    if (intruso) questoes.push({
      formato: "objetiva", tipo,
      enunciado: `Assinale a alternativa que NÃO faz parte de “${topico.titulo}” (${topico.area}):`,
      alternativas: embaralharDeterministico(
        [...daAula, intruso.item], `${topico.id}-alt-b`),
      correta: intruso.item,
      dica: "Quase todas estão na lista de subtópicos da aula; uma veio de uma aula vizinha da mesma área.",
      gabarito: `“${intruso.item}” é de “${intruso.origem}”, não de ${topico.titulo}; as demais são subtópicos desta aula.`,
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

/* ---------- primeira tentativa travada ----------
   A nota que vale é a da PRIMEIRA correção. Corrigir de novo é revisão:
   mostra quanto faria agora, mas não apaga o erro nem infla a média —
   senão bastava ver o gabarito, trocar a alternativa e virar 100.
   Código é exceção (travarPrimeira=false): iterar até os testes
   passarem é o próprio exercício, e o teste é verificável. */
export function registrarTentativa(reg, correcao, resposta, { travarPrimeira = true } = {}) {
  reg.tentativas = (reg.tentativas ?? 0) + 1;
  // Registro antigo (antes da trava): a nota salva vira a primeira.
  const notaPrimeira = reg.notaPrimeira ?? reg.nota;
  if (travarPrimeira && notaPrimeira != null) {
    reg.notaPrimeira = notaPrimeira;
    reg.nota = notaPrimeira;
    reg.notaRevisao = correcao.nota;
    reg.vereditoRevisao = correcao.veredito;
    reg.respostaRevisao = resposta;
    return { primeira: false, notaQueVale: notaPrimeira };
  }
  reg.resposta = resposta;
  Object.assign(reg, correcao);
  if (reg.notaPrimeira == null) {
    reg.notaPrimeira = correcao.nota;
    reg.respostaPrimeira = resposta;
  }
  if (travarPrimeira) {
    delete reg.notaRevisao; delete reg.vereditoRevisao; delete reg.respostaRevisao;
  }
  return { primeira: reg.tentativas === 1, notaQueVale: reg.nota };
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
  // No TCE entram questões AUTORAIS de conteúdo (banco-tce + extra,
  // padrão FCC); nos outros blocos, objetivas de conceito.
  // TCE: 2 do banco principal + 1 do extra + 1 do extra2 (rodízio
  // determinístico por tópico; o restante alimenta o simulado de 70). Base e
  // Faculdade: objetivas de conceito (definição/exemplo), não de índice;
  // as geradas de mapa ficam só como reserva se faltar definição.
  const extra = topico.bloco === "tce" ? objetivasAutoraisExtra(topico) : [];
  const extra2 = topico.bloco === "tce" ? objetivasAutoraisExtra2(topico) : [];
  const objetivas = topico.bloco === "tce"
    ? [...objetivasAutorais(topico),
       ...(extra.length ? [extra[hashTexto(topico.id) % extra.length]] : []),
       ...(extra2.length ? [extra2[hashTexto(`${topico.id}#2`) % extra2.length]] : [])]
    : (objetivasConceitos(topico, todosTopicos, 2).length
        ? objetivasConceitos(topico, todosTopicos, 2)
        : gerarObjetivas(topico, todosTopicos));
  for (const objetiva of objetivas)
    questoes.push({ ...objetiva, indice: questoes.length,
      exercicio: { texto: objetiva.enunciado, gabarito: objetiva.gabarito } });
  return questoes;
}

/* ---------- nota mínima para concluir ----------
   Responder tudo errando não conclui: além de responder a atividade
   inteira, a média das primeiras tentativas precisa atingir a nota
   mínima. Sem isso, "Concluído" era só um clique e o progresso mentia. */
export const NOTA_MINIMA_CONCLUSAO = 60;
export function podeConcluir(notas, totalQuestoes = notas.length) {
  const respondidas = notas.filter((n) => typeof n === "number");
  const total = Math.max(respondidas.length, totalQuestoes || 0);
  const media = respondidas.length
    ? Math.round(respondidas.reduce((a, b) => a + b, 0) / respondidas.length) : 0;
  if (total && respondidas.length < total)
    return { ok: false, media, faltam: total - respondidas.length,
      motivo: `responde a atividade inteira primeiro (faltam ${total - respondidas.length} questões)` };
  if (total && media < NOTA_MINIMA_CONCLUSAO)
    return { ok: false, media, faltam: 0,
      motivo: `sua média foi ${media}/100 e concluir exige pelo menos ${NOTA_MINIMA_CONCLUSAO}/100 — revisa o material e refaz a atividade do zero` };
  return { ok: true, media, faltam: 0, motivo: "" };
}

// O Caco avalia o nível no tópico pelo desempenho na atividade e sugere a
// confiança 0-10, com o porquê em texto. Quem decide é a pessoa.
// Atividade incompleta NÃO sugere "Concluído" nem confiança cheia:
// responder 1 questão bem não é dominar a aula.
export function avaliarNivel(notas, confiancaAtual, totalQuestoes = notas.length) {
  const respondidas = notas.filter((n) => typeof n === "number");
  if (!respondidas.length) return null;
  const total = Math.max(respondidas.length, totalQuestoes || 0);
  const completo = total > 0 && respondidas.length >= total;
  const cobertura = total ? respondidas.length / total : 1;
  const media = Math.round(respondidas.reduce((a, b) => a + b, 0) / respondidas.length);
  const bruta = Math.max(0, Math.min(10, Math.round(media / 10)));
  const teto = completo ? 10 : Math.max(3, Math.round(3 + 5 * cobertura));
  const sugerida = Math.min(bruta, teto);
  const statusSugerido = completo && media >= NOTA_MINIMA_CONCLUSAO && sugerida >= 8 ? "Concluído"
    : sugerida >= 5 || (!completo && media >= 55) ? "Estudando" : "Revisar";
  const detalhe = respondidas.map((n, i) => `questão ${i + 1}: ${n}/100`).join(", ");
  const parcial = completo ? ""
    : ` Isso é parcial (${respondidas.length}/${total} questões): não conclui a aula nem sustenta confiança cheia — termina a atividade pra avaliação valer inteira.`;
  const porque = `Na atividade você fez média ${media}/100 (${detalhe}).` + parcial + " " +
    (sugerida > confiancaAtual
      ? `Isso é mais do que sua confiança atual (${confiancaAtual}/10) sugere, dá pra subir pra ${sugerida}/10.`
      : sugerida < confiancaAtual
        ? `Isso está abaixo da sua confiança atual (${confiancaAtual}/10); o honesto é baixar pra ${sugerida}/10 e revisar o que faltou.`
        : `Bate com sua confiança atual (${confiancaAtual}/10), mantém.`);
  return {
    media, sugerida, statusSugerido, porque,
    respondidas: respondidas.length, total, completo,
    faltam: total - respondidas.length,
  };
}
