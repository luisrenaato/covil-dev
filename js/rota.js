// Rota principal recomendada de estudos (módulo puro: sem DOM, sem fetch,
// sem localStorage). Recebe os tópicos no formato de js/dados.js
// ({id, bloco, area, ordem, titulo, estudar, nivel, prioridade, ...}) e
// devolve ordem, pré-requisitos, tempo estimado, objetivo verificável,
// critério de domínio e a próxima recomendação dado o progresso.
//
// Por que não seguir a ordem do catálogo (data/base-2026.json)?
// A planilha lista as áreas nesta ordem: Lógica, Estruturas de Dados, POO,
// Python, Java, JavaScript, TypeScript, Git, Terminal, SQL, HTTP, Testes,
// Boas Práticas. Isso coloca ED e POO (abstratos) ANTES de qualquer
// linguagem para praticá-los, e Git ANTES de Terminal (sendo que todo
// fluxo de Git é digitado no terminal). A rota abaixo corrige isso:
//   1. lógica básica -> 2. primeira linguagem (Python) -> 3. terminal ->
//   4. Git básico + projeto CLI -> 5. lógica avançada (agora com linguagem
//   para implementar) -> 6. ED essencial -> 7. POO -> 8. Java ->
//   9. JavaScript -> 10. TypeScript -> 11. SQL -> 12. HTTP/APIs ->
//   13. testes + projeto web -> 14. terminal/Git avançado ->
//   15. aprofundamento (ED/POO avançados) -> 16. boas práticas ->
//   17. projeto integrador.
// Faculdade 2027 e TCE-GO 2026 são trilhas paralelas (têm calendário
// próprio): para elas valem a ordem interna de cada área e os mesmos
// objetivo/critério/tempo deste módulo, sem entrar na rota principal.

const faixa = (area, de, ate) => ({ area, de, ate });
const ref = (area, ordem) => ({ area, ordem });

// Marcos são projetos (não são tópicos do catálogo): entram na rota com
// id próprio ("projeto-cli" etc.) e podem ser marcados no progresso com
// esse id, igual a um tópico.
export const ETAPAS_ROTA = [
  {
    id: "logica-base",
    titulo: "Lógica básica",
    objetivo: "Pensar em passos: variáveis, condições, laços e funções antes de decorar sintaxe.",
    requer: [],
    itens: [faixa("Lógica e Algoritmos", 1, 8)],
  },
  {
    id: "primeira-linguagem",
    titulo: "Primeira linguagem: Python",
    objetivo: "Transformar a lógica em código rodando de verdade, numa linguagem só.",
    requer: [ref("Lógica e Algoritmos", 5)],
    itens: [faixa("Python", 1, 5)],
  },
  {
    id: "terminal-antes-do-git",
    titulo: "Terminal e Linux (antes do Git)",
    objetivo: "Navegar por pastas e arquivos sem medo: é onde Git, Python e Node são executados.",
    requer: [ref("Python", 1)],
    itens: [faixa("Terminal e Linux", 1, 2)],
  },
  {
    id: "git-basico",
    titulo: "Git básico + primeiro projeto versionado",
    objetivo: "Salvar versões do próprio código e publicar no GitHub desde cedo.",
    requer: [ref("Terminal e Linux", 2)],
    itens: [
      faixa("Git e Versionamento", 1, 3),
      {
        marco: {
          id: "projeto-cli",
          titulo: "Projeto 1 — programa de terminal em Python, versionado",
          minutos: 180,
          objetivo:
            "Entregar um programa de terminal em Python (ex.: controle de tarefas ou de gastos) que lê e grava um arquivo, com pelo menos 5 commits no GitHub e README explicando como rodar.",
          criterio: [
            "O programa roda do zero seguindo só o README, sem ajuda de ninguém.",
            "Usa funções, uma coleção (lista/dicionário) e arquivo com tratamento de erro.",
            "Histórico do Git mostra evolução em commits pequenos, não um commit gigante.",
          ],
          evidencia: "Link do repositório + programa rodando a partir de um clone limpo.",
          requer: [ref("Python", 5), ref("Git e Versionamento", 3)],
        },
      },
    ],
  },
  {
    id: "logica-avancada",
    titulo: "Lógica avançada (recursão, Big O, busca e ordenação)",
    objetivo: "Agora com linguagem na mão: implementar e medir, não só assistir.",
    requer: [ref("Python", 4)],
    itens: [faixa("Lógica e Algoritmos", 9, 14)],
  },
  {
    id: "ed-essencial",
    titulo: "Estruturas de dados essenciais",
    objetivo: "Lista, pilha, fila, hash e conjunto implementados e com custo conhecido.",
    requer: [ref("Lógica e Algoritmos", 10), ref("Python", 3)],
    itens: [faixa("Estruturas de Dados", 1, 6)],
  },
  {
    id: "poo",
    titulo: "Orientação a objetos (conceitos + Python)",
    objetivo: "Modelar com classes depois de já programar com funções e coleções.",
    requer: [ref("Python", 4)],
    itens: [faixa("POO (Orientação a Objetos)", 1, 6), faixa("Python", 6, 6)],
  },
  {
    id: "java",
    titulo: "Java (segunda linguagem, tipada)",
    objetivo: "Reaproveitar lógica/ED/POO numa linguagem tipada e verbosa, sem reaprender a programar.",
    requer: [ref("Python", 4)],
    itens: [faixa("Java", 1, 6)],
  },
  {
    id: "javascript",
    titulo: "JavaScript (linguagem da web)",
    objetivo: "Funções, objetos, DOM e async: a base de tudo que roda no navegador.",
    requer: [ref("Python", 4)],
    itens: [faixa("JavaScript", 1, 11)],
  },
  {
    id: "typescript",
    titulo: "TypeScript",
    objetivo: "Tipos sobre o JavaScript que você já sabe, não antes dele.",
    requer: [ref("JavaScript", 7)],
    itens: [faixa("TypeScript", 1, 4)],
  },
  {
    id: "sql",
    titulo: "SQL e banco de dados",
    objetivo: "Modelar tabelas e consultar com SELECT/JOIN/agregação. Pode andar em paralelo com JS/TS.",
    requer: [ref("Lógica e Algoritmos", 8)],
    itens: [faixa("SQL e Banco de Dados", 1, 6)],
  },
  {
    id: "http-apis",
    titulo: "HTTP e APIs",
    objetivo: "Entender a conversa navegador-servidor e consumir uma API de verdade com fetch.",
    requer: [ref("JavaScript", 11)],
    itens: [faixa("HTTP e APIs", 1, 4)],
  },
  {
    id: "testes",
    titulo: "Testes e depuração",
    objetivo: "Provar que o código funciona e achar erro com método, não no chute.",
    requer: [ref("Python", 4)],
    itens: [
      faixa("Testes e Depuração", 1, 4),
      {
        marco: {
          id: "projeto-web",
          titulo: "Projeto 2 — página web que consome uma API, com testes",
          minutos: 360,
          objetivo:
            "Entregar uma página em JavaScript/TypeScript que busca dados de uma API pública com fetch, trata erro e estado vazio, e tem testes automatizados das funções principais, versionada no GitHub.",
          criterio: [
            "A página funciona com a rede desligada mostrando erro tratado (não tela branca).",
            "Pelo menos 5 testes automatizados passam e um deles cobre um caso de erro.",
            "README explica o que a página faz, de onde vêm os dados e como rodar os testes.",
          ],
          evidencia: "Link do repositório + testes passando + página aberta no navegador.",
          requer: [ref("TypeScript", 4), ref("HTTP e APIs", 3), ref("Testes e Depuração", 3)],
        },
      },
    ],
  },
  {
    id: "terminal-git-avancado",
    titulo: "Terminal e Git avançado (colaboração)",
    objetivo: "Permissões, processos, branches, merge e desfazer sem medo — agora com uso real acumulado.",
    requer: [ref("Git e Versionamento", 3), ref("Terminal e Linux", 2)],
    itens: [faixa("Terminal e Linux", 3, 4), faixa("Git e Versionamento", 4, 6)],
  },
  {
    id: "aprofundamento",
    titulo: "Aprofundamento (ED/POO avançados e noções finais das linguagens)",
    objetivo: "Árvore, grafo, heap, SOLID e o 'além do básico' só depois da base inteira funcionando.",
    requer: [],
    itens: [
      faixa("Estruturas de Dados", 7, 9),
      faixa("POO (Orientação a Objetos)", 7, 8),
      faixa("Python", 7, 7),
      faixa("Java", 7, 7),
      faixa("JavaScript", 12, 12),
    ],
  },
  {
    id: "boas-praticas",
    titulo: "Boas práticas e entrevista técnica",
    objetivo: "Código limpo, refatoração com rede de testes e explicar raciocínio em voz alta.",
    requer: [ref("Testes e Depuração", 3)],
    itens: [faixa("Boas Práticas", 1, 4)],
  },
  {
    id: "projeto-integrador",
    titulo: "Projeto integrador",
    objetivo: "Juntar tudo num produto pequeno e completo, do banco à tela.",
    requer: [ref("Boas Práticas", 4)],
    itens: [
      {
        marco: {
          id: "projeto-integrador",
          titulo: "Projeto integrador — aplicação completa (front + API + banco + testes)",
          minutos: 600,
          objetivo:
            "Entregar uma aplicação completa e pequena: tela em TypeScript, API própria ou consumida com contrato claro, dados persistidos (SQL), testes automatizados, Git com branches e README com decisões técnicas justificadas.",
          criterio: [
            "Outra pessoa clona, segue o README e usa a aplicação sem te perguntar nada.",
            "Dados sobrevivem ao fechar e reabrir (persistência real, não variável em memória).",
            "Testes cobrem a regra principal e um erro; todos passam.",
            "Você explica em 5 minutos cada escolha (linguagem, banco, estrutura) e um trade-off de cada uma.",
          ],
          evidencia: "Repositório público + aplicação rodando + apresentação oral de 5 minutos.",
          requer: [
            ref("Boas Práticas", 4),
            ref("SQL e Banco de Dados", 6),
            ref("HTTP e APIs", 3),
            ref("TypeScript", 4),
            ref("Git e Versionamento", 6),
            ref("Testes e Depuração", 3),
          ],
        },
      },
    ],
  },
];

/* ---------------- tempo estimado ---------------- */

const MINUTOS_POR_NIVEL = { base: 60, intermediario: 90, avancado: 150 };

function semAcento(texto) {
  return String(texto ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function contarSubtopicos(topico) {
  const texto = String(topico?.estudar ?? "").trim();
  if (!texto) return 0;
  return texto.split(/[;,]/).map((p) => p.trim()).filter(Boolean).length;
}

/**
 * Tempo de estudo ATIVO (assistir/ler + fazer exercícios), não a duração
 * do vídeo. É estimativa para planejar a semana, com faixa honesta:
 * quem já viu o assunto fica perto do mínimo; primeira vez, do máximo.
 */
export function estimarTempo(topico) {
  if (topico?.minutos) {
    const minutos = topico.minutos;
    return {
      minutos,
      minutosMin: Math.round((minutos * 0.7) / 15) * 15,
      minutosMax: Math.round((minutos * 1.4) / 15) * 15,
      sessoes: Math.ceil(minutos / 50),
      base: "projeto: tempo de construir, travar e corrigir, não de assistir",
    };
  }
  const nivel = semAcento(topico?.nivel);
  const chave = nivel.startsWith("avan") ? "avancado"
    : nivel.startsWith("inter") ? "intermediario" : "base";
  const subt = contarSubtopicos(topico);
  const extra = Math.min(60, Math.max(0, subt - 3) * 15);
  const minutos = MINUTOS_POR_NIVEL[chave] + extra;
  return {
    minutos,
    minutosMin: Math.max(30, Math.round((minutos * 0.7) / 15) * 15),
    minutosMax: Math.round((minutos * 1.4) / 15) * 15,
    sessoes: Math.ceil(minutos / 50),
    base: `nível ${topico?.nivel || "Base"} (${MINUTOS_POR_NIVEL[chave]} min) + ${subt} subtópico(s)`,
  };
}

/* ---------------- objetivo verificável e critério de domínio ---------------- */

function categoria(topico) {
  const area = semAcento(topico?.area);
  if (topico?.bloco === "tce") return "concurso";
  if (/terminal|git/.test(area)) return "ferramenta";
  if (/sql|banco de dados/.test(area)) return "dados";
  if (/http|web|redes/.test(area)) return "web";
  if (/testes|depuracao/.test(area)) return "testes";
  if (/poo|orientacao a objetos/.test(area)) return "poo";
  if (/logica|algoritmos|estruturas de dados|discretas/.test(area)) return "logica-ed";
  if (/python|java|javascript|typescript/.test(area)) return "linguagem";
  if (topico?.bloco === "faculdade") return "teoria";
  return "geral";
}

const MODELOS = {
  linguagem: {
    objetivo: (t) => `Escrever, do zero e sem copiar, um programa pequeno usando ${t.titulo} (${t.estudar}) e prever a saída antes de rodar.`,
    criterio: [
      "Resolve um exercício novo do tópico sem consultar o material (só a documentação da linguagem).",
      "Prevê a saída de um trecho antes de executar e acerta, ou explica onde errou.",
      "Explica em voz alta, em até 2 minutos, para que serve e um erro comum de quem está aprendendo.",
    ],
    evidencia: "Código próprio rodando + previsão registrada antes da execução.",
  },
  "logica-ed": {
    objetivo: (t) => `Implementar ${t.titulo} (${t.estudar}) numa linguagem que você já domina e dizer o custo (Big O) de cada operação principal.`,
    criterio: [
      "Implementação própria passa nos casos normal, vazio e de borda (um elemento / duplicado).",
      "Diz o custo de tempo e memória sem olhar e justifica com o tamanho da entrada.",
      "Resolve um problema novo escolhendo essa estrutura e explicando por que não outra.",
    ],
    evidencia: "Implementação + teste de borda + custo anotado ao lado do código.",
  },
  poo: {
    objetivo: (t) => `Modelar um exemplo real (não o do vídeo) aplicando ${t.titulo} (${t.estudar}), com classes de responsabilidade clara.`,
    criterio: [
      "O modelo roda e cada classe tem um papel que você explica em uma frase.",
      "Mostra um caso em que a alternativa (ex.: herança x composição) seria pior, e por quê.",
      "Refatora um trecho seu antigo aplicando o conceito sem quebrar o comportamento.",
    ],
    evidencia: "Código do modelo + frase de responsabilidade de cada classe.",
  },
  ferramenta: {
    objetivo: (t) => `Executar ${t.titulo} (${t.estudar}) num ambiente descartável, errando de propósito e se recuperando.`,
    criterio: [
      "Faz o fluxo completo sem seguir tutorial, só com --help/documentação.",
      "Provoca o erro mais comum do tópico e desfaz/recupera sem perder trabalho.",
      "Explica o que cada comando fez no estado (arquivos, repositório, processo), não só a sintaxe.",
    ],
    evidencia: "Histórico de comandos ou repositório descartável mostrando o fluxo e a recuperação.",
  },
  dados: {
    objetivo: (t) => `Modelar/consultar um conjunto de dados seu aplicando ${t.titulo} (${t.estudar}), prevendo o resultado antes de executar.`,
    criterio: [
      "Escreve a consulta/modelo do zero e o resultado bate com a previsão (ou explica a diferença).",
      "Testa o caso que quebra: duplicado, nulo, tabela vazia ou chave errada.",
      "Explica a escolha (ex.: tipo de JOIN, normalização) pelo dado, não pela decoreba.",
    ],
    evidencia: "Consulta/modelo salvo + previsão e resultado lado a lado.",
  },
  web: {
    objetivo: (t) => `Fazer ${t.titulo} (${t.estudar}) acontecer de verdade no navegador/terminal e inspecionar o que trafegou.`,
    criterio: [
      "Mostra a requisição/resposta real (DevTools ou terminal) e nomeia método, status e corpo.",
      "Trata um erro real (404, rede fora, JSON inesperado) sem a tela quebrar.",
      "Explica o caminho completo em voz alta, do clique até o dado aparecer.",
    ],
    evidencia: "Captura/registro da requisição + tratamento de erro demonstrado.",
  },
  testes: {
    objetivo: (t) => `Aplicar ${t.titulo} (${t.estudar}) num código seu que já existe, incluindo um caso que falha.`,
    criterio: [
      "Existe um teste que falhava antes da correção e passa depois (vermelho -> verde).",
      "O teste cobre comportamento, não detalhe interno: renomear variável não quebra o teste.",
      "Você localiza um defeito plantado usando o método do tópico, sem chute aleatório.",
    ],
    evidencia: "Saída dos testes antes/depois + defeito encontrado e corrigido.",
  },
  teoria: {
    objetivo: (t) => `Resolver exercícios de ${t.titulo} (${t.estudar}) no papel/código, explicando cada passo, no padrão da disciplina.`,
    criterio: [
      "Acerta pelo menos 7 de 10 exercícios novos sem consultar a resolução.",
      "Explica o porquê de cada passo, não só a conta/resultado final.",
      "Refaz um exercício errado dias depois e acerta sem ver a correção.",
    ],
    evidencia: "Lista resolvida com erros marcados e refeitos.",
  },
  concurso: {
    objetivo: (t) => `Responder questões de ${t.titulo} (${t.estudar}) no padrão FCC, cronometrado e sem consulta, conferindo no edital/fonte oficial.`,
    criterio: [
      "Acerta pelo menos 70% de um bloco de questões novas do tópico, no tempo de prova.",
      "Para cada erro, anota a regra/artigo que decidiu a questão (não só a alternativa certa).",
      "Revisita os erros após alguns dias e acerta as questões refeitas.",
    ],
    evidencia: "Bloco de questões com percentual, tempo e caderno de erros do tópico.",
  },
  geral: {
    objetivo: (t) => `Aplicar ${t.titulo} (${t.estudar}) num exemplo seu, sem copiar o exemplo do material.`,
    criterio: [
      "Resolve um caso novo sem consultar o material.",
      "Explica em voz alta o que fez e um erro comum do tópico.",
      "Anota onde usaria isso num projeto real seu.",
    ],
    evidencia: "Exemplo próprio resolvido + anotação de uso real.",
  },
};

/** Objetivo verificável + critério de domínio de um tópico (ou marco). */
export function objetivoECriterio(topico) {
  if (topico?.objetivo && topico?.criterio) {
    return { objetivo: topico.objetivo, criterio: [...topico.criterio], evidencia: topico.evidencia ?? "" };
  }
  const modelo = MODELOS[categoria(topico)] ?? MODELOS.geral;
  const t = { titulo: topico?.titulo ?? "este tópico", estudar: topico?.estudar || "subtópicos do catálogo" };
  return { objetivo: modelo.objetivo(t), criterio: [...modelo.criterio], evidencia: modelo.evidencia };
}

/* ---------------- construção da rota ---------------- */

function indicePorAreaOrdem(topicos, bloco) {
  const mapa = new Map();
  for (const t of topicos ?? []) {
    if (bloco && t.bloco && t.bloco !== bloco) continue;
    mapa.set(`${t.area}#${t.ordem}`, t);
  }
  return mapa;
}

/**
 * Monta a rota principal (bloco "base") na ordem recomendada.
 * Tópico do bloco que não estiver em nenhuma etapa NÃO some: entra no fim,
 * marcado foraDaRota, para a rota nunca esconder conteúdo do catálogo.
 */
export function construirRota(topicos, opcoes = {}) {
  const { bloco = "base", incluirMarcos = true } = opcoes;
  const doBloco = (topicos ?? []).filter((t) => !t.bloco || t.bloco === bloco);
  const porAreaOrdem = indicePorAreaOrdem(doBloco, bloco);
  const entradas = [];
  const usados = new Set();

  const resolverRef = (r) => porAreaOrdem.get(`${r.area}#${r.ordem}`) ?? null;

  for (const etapa of ETAPAS_ROTA) {
    let primeiroDaEtapa = true;
    for (const item of etapa.itens) {
      if (item.marco) {
        if (!incluirMarcos) continue;
        const m = item.marco;
        entradas.push({
          posicao: entradas.length + 1,
          tipo: "projeto",
          id: m.id,
          titulo: m.titulo,
          area: etapa.titulo,
          topico: null,
          etapa: { id: etapa.id, titulo: etapa.titulo, objetivo: etapa.objetivo },
          prerequisitos: (m.requer ?? []).map(resolverRef).filter(Boolean).map((t) => t.id),
          tempo: estimarTempo(m),
          ...objetivoECriterio(m),
        });
        primeiroDaEtapa = false;
        continue;
      }
      const daFaixa = doBloco
        .filter((t) => t.area === item.area && t.ordem >= item.de && t.ordem <= item.ate)
        .sort((a, b) => a.ordem - b.ordem);
      for (const topico of daFaixa) {
        if (usados.has(topico.id)) continue;
        usados.add(topico.id);
        const prerequisitos = new Set();
        // Dentro da área, a ordem do catálogo já é a ordem de aprendizado.
        const anterior = resolverRef({ area: topico.area, ordem: topico.ordem - 1 });
        if (anterior && anterior.id !== topico.id) prerequisitos.add(anterior.id);
        // O primeiro tópico da etapa carrega a "porta de entrada" dela
        // (ex.: Git 1 exige Terminal 2; ED 1 exige Big O + coleções).
        if (primeiroDaEtapa) {
          for (const r of etapa.requer ?? []) {
            const alvo = resolverRef(r);
            if (alvo && alvo.id !== topico.id) prerequisitos.add(alvo.id);
          }
        }
        entradas.push({
          posicao: entradas.length + 1,
          tipo: "topico",
          id: topico.id,
          titulo: topico.titulo,
          area: topico.area,
          topico,
          etapa: { id: etapa.id, titulo: etapa.titulo, objetivo: etapa.objetivo },
          prerequisitos: [...prerequisitos],
          tempo: estimarTempo(topico),
          ...objetivoECriterio(topico),
        });
        primeiroDaEtapa = false;
      }
    }
  }

  for (const topico of doBloco) {
    if (usados.has(topico.id)) continue;
    const anterior = resolverRef({ area: topico.area, ordem: topico.ordem - 1 });
    entradas.push({
      posicao: entradas.length + 1,
      tipo: "topico",
      id: topico.id,
      titulo: topico.titulo,
      area: topico.area,
      topico,
      etapa: { id: "fora-da-rota", titulo: "Fora da rota (catálogo mudou)", objetivo: "Tópico novo ainda não posicionado na rota recomendada." },
      prerequisitos: anterior ? [anterior.id] : [],
      foraDaRota: true,
      tempo: estimarTempo(topico),
      ...objetivoECriterio(topico),
    });
  }

  // Detalhe legível dos pré-requisitos (para a UI não mostrar só ids).
  const porId = new Map(entradas.map((e) => [e.id, e]));
  const topicoPorId = new Map(doBloco.map((t) => [t.id, t]));
  for (const e of entradas) {
    e.prerequisitosDetalhe = e.prerequisitos.map((id) => {
      const alvo = porId.get(id) ?? topicoPorId.get(id);
      return { id, titulo: alvo?.titulo ?? id, area: alvo?.area ?? "" };
    });
  }
  return entradas;
}

/** Confere cobertura e ordem: nada duplicado, nada faltando, pré-requisito sempre antes. */
export function validarRota(topicos, opcoes = {}) {
  const rota = construirRota(topicos, opcoes);
  const posicao = new Map(rota.map((e) => [e.id, e.posicao]));
  const ids = rota.filter((e) => e.tipo === "topico").map((e) => e.id);
  const duplicados = ids.filter((id, i) => ids.indexOf(id) !== i);
  const foraDaRota = rota.filter((e) => e.foraDaRota).map((e) => e.id);
  const prerequisitosForaDeOrdem = [];
  for (const e of rota) {
    for (const p of e.prerequisitos) {
      if (!posicao.has(p) || posicao.get(p) >= e.posicao) {
        prerequisitosForaDeOrdem.push({ id: e.id, prerequisito: p });
      }
    }
  }
  return {
    ok: duplicados.length === 0 && foraDaRota.length === 0 && prerequisitosForaDeOrdem.length === 0,
    totalEntradas: rota.length,
    totalTopicos: ids.length,
    totalProjetos: rota.length - ids.length,
    duplicados,
    foraDaRota,
    prerequisitosForaDeOrdem,
    minutosTotais: rota.reduce((s, e) => s + e.tempo.minutos, 0),
  };
}

/* ---------------- pré-requisitos por área/tópico ---------------- */

/**
 * Pré-requisitos de um tópico qualquer (qualquer bloco).
 * Base: derivados da rota. Faculdade/TCE: tópico anterior da mesma área
 * (trilha paralela, ordem interna do catálogo).
 */
export function prerequisitosDoTopico(topico, topicos = []) {
  if (!topico) return [];
  if (!topico.bloco || topico.bloco === "base") {
    const entrada = construirRota(topicos).find((e) => e.id === topico.id);
    if (entrada) return entrada.prerequisitosDetalhe;
  }
  const anterior = (topicos ?? []).find(
    (t) => t.bloco === topico.bloco && t.area === topico.area && t.ordem === topico.ordem - 1,
  );
  return anterior ? [{ id: anterior.id, titulo: anterior.titulo, area: anterior.area }] : [];
}

/**
 * Pré-requisitos de uma área da Base, derivados da posição dela na rota:
 * em quais etapas ela aparece, quais tópicos são a porta de entrada e
 * quais áreas vêm antes da primeira aparição dela.
 */
export function prerequisitosDaArea(area, topicos = []) {
  const etapas = [];
  const requerRefs = [];
  const areasAnteriores = [];
  let viuArea = false;
  for (const etapa of ETAPAS_ROTA) {
    const areasDaEtapa = etapa.itens.filter((i) => i.area).map((i) => i.area);
    if (!viuArea) {
      for (const a of areasDaEtapa) {
        if (a === area) { viuArea = true; break; }
        if (!areasAnteriores.includes(a)) areasAnteriores.push(a);
      }
    }
    if (areasDaEtapa.includes(area)) {
      etapas.push({ id: etapa.id, titulo: etapa.titulo });
      if (etapas.length === 1) requerRefs.push(...(etapa.requer ?? []));
    }
  }
  const porAreaOrdem = indicePorAreaOrdem(topicos, "base");
  return {
    area,
    etapas,
    areasAnteriores: areasAnteriores.filter((a) => a !== area),
    requerTopicos: requerRefs.map((r) => {
      const t = porAreaOrdem.get(`${r.area}#${r.ordem}`);
      return { area: r.area, ordem: r.ordem, id: t?.id ?? null, titulo: t?.titulo ?? `${r.area} ${r.ordem}` };
    }),
  };
}

/** Áreas da Base na ordem em que aparecem pela primeira vez na rota. */
export const ORDEM_AREAS_ROTA = (() => {
  const ordem = [];
  for (const etapa of ETAPAS_ROTA) {
    for (const item of etapa.itens) {
      if (item.area && !ordem.includes(item.area)) ordem.push(item.area);
    }
  }
  return ordem;
})();

/* ---------------- progresso e próxima recomendação ---------------- */

const STATUS_FEITO = new Set(["concluido", "concluida", "dominado", "dominada", "feito", "done", "completed"]);

/**
 * Aceita o progresso em qualquer formato que o app já usa:
 * estado inteiro ({topicos: {...}}), mapa id->{feito,status,confianca},
 * Set/Array de ids feitos, ou Map.
 */
export function normalizarProgresso(progresso) {
  if (!progresso) return {};
  if (progresso instanceof Set || Array.isArray(progresso)) {
    return Object.fromEntries([...progresso].map((id) => [id, { feito: true }]));
  }
  if (progresso instanceof Map) return Object.fromEntries(progresso);
  if (progresso.topicos && typeof progresso.topicos === "object") return progresso.topicos;
  return progresso;
}

export function estaFeito(progresso, id) {
  const registro = normalizarProgresso(progresso)[id];
  if (!registro) return false;
  if (registro === true) return true;
  if (registro.feito === true) return true;
  return STATUS_FEITO.has(semAcento(registro.status));
}

function confiancaDe(progresso, id) {
  const registro = normalizarProgresso(progresso)[id];
  const valor = Number(registro?.confianca);
  return Number.isFinite(valor) ? valor : null;
}

/**
 * Próxima recomendada: a primeira entrada da rota ainda não feita cujos
 * pré-requisitos estão feitos. Se tudo estiver feito, tipo "fim".
 * Revisão (feito com confiança baixa) não rouba a vez por padrão: vem em
 * revisaoSugerida; com {priorizarRevisao:true} ela vira a recomendação.
 */
export function proximaRecomendada(topicos, progresso, opcoes = {}) {
  const { priorizarRevisao = false, revisarConfiancaAte = 4, incluirMarcos = true } = opcoes;
  const rota = construirRota(topicos, { incluirMarcos });
  const feito = (id) => estaFeito(progresso, id);
  const pendentes = rota.filter((e) => !feito(e.id));
  const feitas = rota.length - pendentes.length;

  const revisao = rota.find((e) => {
    if (!feito(e.id)) return false;
    const c = confiancaDe(progresso, e.id);
    return c !== null && c <= revisarConfiancaAte;
  }) ?? null;

  const base = {
    total: rota.length,
    feitas,
    restantes: pendentes.length,
    percentual: rota.length ? Math.round((feitas / rota.length) * 100) : 100,
    revisaoSugerida: revisao
      ? { entrada: revisao, motivo: `Marcado como feito, mas confiança ${confiancaDe(progresso, revisao.id)}/10: revisar antes de empilhar assunto novo em cima.` }
      : null,
  };

  if (priorizarRevisao && revisao) {
    return { tipo: "revisao", entrada: revisao, motivo: base.revisaoSugerida.motivo, prerequisitosPendentes: [], ...base };
  }
  if (!pendentes.length) {
    return { tipo: "fim", entrada: null, motivo: "Rota principal completa, incluindo o projeto integrador.", prerequisitosPendentes: [], ...base };
  }
  const liberada = pendentes.find((e) => e.prerequisitos.every(feito));
  const escolhida = liberada ?? pendentes[0];
  const prerequisitosPendentes = escolhida.prerequisitosDetalhe.filter((p) => !feito(p.id));
  return {
    tipo: escolhida.tipo === "projeto" ? "projeto" : "topico",
    entrada: escolhida,
    motivo: liberada
      ? `Próxima da rota (${escolhida.etapa.titulo}) com pré-requisitos cumpridos.`
      : "Nenhuma pendente está liberada: termine os pré-requisitos indicados primeiro.",
    prerequisitosPendentes,
    ...base,
  };
}

/** As próximas N liberadas (para mostrar uma fila, não só uma). */
export function proximasRecomendadas(topicos, progresso, quantidade = 3, opcoes = {}) {
  const rota = construirRota(topicos, { incluirMarcos: opcoes.incluirMarcos ?? true });
  const feito = (id) => estaFeito(progresso, id);
  return rota
    .filter((e) => !feito(e.id) && e.prerequisitos.every(feito))
    .slice(0, Math.max(1, quantidade));
}

/** Resumo da rota para HUD/relatório: tempo total, por etapa e progresso. */
export function resumoRota(topicos, progresso = {}, opcoes = {}) {
  const rota = construirRota(topicos, opcoes);
  const porEtapa = ETAPAS_ROTA.map((etapa) => {
    const entradas = rota.filter((e) => e.etapa.id === etapa.id);
    return {
      id: etapa.id,
      titulo: etapa.titulo,
      objetivo: etapa.objetivo,
      entradas: entradas.length,
      feitas: entradas.filter((e) => estaFeito(progresso, e.id)).length,
      minutos: entradas.reduce((s, e) => s + e.tempo.minutos, 0),
    };
  }).filter((e) => e.entradas > 0);
  const minutosTotais = rota.reduce((s, e) => s + e.tempo.minutos, 0);
  return {
    totalEntradas: rota.length,
    totalTopicos: rota.filter((e) => e.tipo === "topico").length,
    totalProjetos: rota.filter((e) => e.tipo === "projeto").length,
    minutosTotais,
    horasTotais: Math.round((minutosTotais / 60) * 10) / 10,
    porEtapa,
    proxima: proximaRecomendada(topicos, progresso, opcoes),
  };
}
