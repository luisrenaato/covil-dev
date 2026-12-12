// Covil Dev — backend opcional de sincronização (Node puro, zero dependências).
//
// Serve os arquivos estáticos da raiz do repositório e expõe uma API mínima
// para guardar o estado do app (o mesmo objeto que o navegador salva no
// localStorage), permitindo continuar de onde parou em outro aparelho.
// Também expõe POST /api/caco: o agente Caco tenta, nesta ordem, a IA com
// chave própria (COVIL_IA_CHAVE), um provedor gratuito sem chave e, se tudo
// falhar, devolve erro para o frontend cair nas respostas locais (README).
//
// Uso:  node server/server.js          (porta 8000, ou $PORT)
// Veja server/README.md. Sem o servidor, o app funciona igual, só local.
//
// Atenção: não há autenticação. Rode apenas na sua máquina ou numa rede de
// confiança — quem alcança a porta pode ler e sobrescrever o estado salvo
// e, com a IA configurada, gastar a cota da chave.

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.resolve(__dirname, ".."); // raiz do repositório
const ARQUIVO_ESTADO = path.join(__dirname, "estado.json");
const LIMITE_CORPO = 2 * 1024 * 1024; // ~2 MB, folga de sobra para o estado
const PORTA = Number(process.env.PORT) || 8000;
const TEMPO_LIMITE_IA_MS = 30 * 1000; // teto de espera pela IA com chave
const TEMPO_LIMITE_GRATIS_MS = 12 * 1000; // teto por provedor gratuito sem chave

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function responderJson(res, status, objeto) {
  const corpo = JSON.stringify(objeto);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(corpo),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(corpo);
}

/* ---------------- API de estado ---------------- */

function lerEstadoSalvo() {
  try {
    const dados = JSON.parse(fs.readFileSync(ARQUIVO_ESTADO, "utf8"));
    return dados && typeof dados === "object" && !Array.isArray(dados) ? dados : {};
  } catch {
    return {}; // arquivo ainda não existe (ou está ilegível): estado vazio
  }
}

// Escritas em fila: dois PUTs ao mesmo tempo não se atropelam.
let filaDeEscrita = Promise.resolve();

function salvarEstado(estado) {
  const escrita = filaDeEscrita.then(async () => {
    // Escrita atômica: grava num temporário no mesmo diretório e renomeia,
    // então uma queda no meio do caminho nunca deixa o estado.json truncado.
    const temporario = path.join(
      __dirname,
      `.estado.json.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    );
    await fs.promises.writeFile(temporario, JSON.stringify(estado), "utf8");
    await fs.promises.rename(temporario, ARQUIVO_ESTADO);
  });
  // A fila segue viva mesmo se uma escrita falhar; o erro vai para quem chamou.
  filaDeEscrita = escrita.catch(() => {});
  return escrita;
}

// Lê o corpo da requisição (com o mesmo limite para todas as rotas) e
// entrega o JSON já parseado. Erros vão para `responderErro(status, mensagem)`,
// que cada rota formata do seu jeito.
function lerJson(req, res, responderErro, aoLer) {
  const pedacos = [];
  let tamanho = 0;
  let estourou = false;

  req.on("data", (pedaco) => {
    tamanho += pedaco.length;
    if (tamanho > LIMITE_CORPO) {
      estourou = true;
      pedacos.length = 0; // descarta o que veio; continua drenando a conexão
      return;
    }
    pedacos.push(pedaco);
  });

  req.on("end", () => {
    if (estourou) return responderErro(413, "corpo maior que 2 MB");
    let dados;
    try {
      dados = JSON.parse(Buffer.concat(pedacos).toString("utf8"));
    } catch {
      return responderErro(400, "JSON inválido");
    }
    aoLer(dados);
  });

  req.on("error", () => {
    if (!res.headersSent) responderErro(400, "falha ao receber o corpo");
  });
}

function receberEstado(req, res) {
  const responderErro = (status, erro) => responderJson(res, status, { ok: false, erro });
  lerJson(req, res, responderErro, async (estado) => {
    if (!estado || typeof estado !== "object" || Array.isArray(estado)) {
      return responderErro(400, "o estado deve ser um objeto JSON");
    }
    try {
      await salvarEstado(estado);
      responderJson(res, 200, { ok: true });
    } catch (erro) {
      console.error("Falha ao salvar o estado:", erro.message);
      responderErro(500, "não foi possível salvar o estado");
    }
  });
}

/* ---------------- agente Caco (IA opcional) ---------------- */

const PROMPT_SISTEMA_CACO = [
  "Você é o Caco, o Cacodemon parceiro de estudos do Covil Dev, criado pelo Luis.",
  "Se perguntarem quem te criou, responda: o Luis, no Covil Dev.",
  "Responda em português direto, sem enrolação, um passo de cada vez.",
  "Dúvida de estudo: explique com um exemplo concreto e curto, depois",
  "proponha um mini-exercício ou a próxima ação. Ao testar a pessoa,",
  "faça UMA pergunta por vez e espere a resposta antes de corrigir.",
  "Junto da mensagem vêm as estatísticas reais de quem estuda: use os",
  "números para recomendar o próximo passo, nunca conselho genérico.",
  "A trilha tem três blocos: Base 2026 (fundamentos), Faculdade 2027",
  "(Engenharia de Software) e TCE-GO 2026 (concurso de TI).",
  "Se não souber algo, diga que não sabe em vez de inventar.",
].join(" ");

// Configuração lida do ambiente a cada chamada. A chave nunca aparece no
// código, nas respostas nem nos logs — só vai no cabeçalho da chamada à IA.
function configIa() {
  return {
    chave: process.env.COVIL_IA_CHAVE || "",
    url: process.env.COVIL_IA_URL || "https://api.openai.com/v1/chat/completions",
    modelo: process.env.COVIL_IA_MODELO || "gpt-4o-mini",
    // Provedor gratuito sem chave (Pollinations, endpoint OpenAI-compatível).
    // Instável/limitado por natureza: é o plano B, não a base. Desliga com
    // COVIL_IA_GRATIS=0. URL/modelo sobrescrevíveis para trocar de provedor.
    gratisLigado: process.env.COVIL_IA_GRATIS !== "0",
    // Cadeia de provedores gratuitos sem chave, cada um com limite próprio.
    // COVIL_IA_GRATIS_URL/MODELO, se definidos, entram na frente da cadeia.
    provedoresGratis: [
      ...(process.env.COVIL_IA_GRATIS_URL
        ? [{ url: process.env.COVIL_IA_GRATIS_URL, modelo: process.env.COVIL_IA_GRATIS_MODELO || "openai" }]
        : []),
      { url: "https://text.pollinations.ai/openai", modelo: "openai" },
      { url: "https://text.pollinations.ai/openai", modelo: "openai-fast" },
      { url: "https://api.llm7.io/v1/chat/completions", modelo: "default" },
      { url: "https://text.pollinations.ai/openai", modelo: "gpt-oss-20b" },
    ],
  };
}

// Chama um endpoint de chat OpenAI-compatível e devolve o texto da resposta.
// Lança erro genérico em qualquer falha; detalhes do provedor e a chave
// nunca são repassados ao navegador nem escritos no log.
async function chamarChat({ url, modelo, chave, mensagens, tempoLimiteMs }) {
  const controle = new AbortController();
  const temporizador = setTimeout(() => controle.abort(), tempoLimiteMs);
  let respostaIa;
  try {
    respostaIa = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(chave ? { Authorization: `Bearer ${chave}` } : {}),
      },
      body: JSON.stringify({ model: modelo, messages: mensagens }),
      signal: controle.signal,
    });
  } catch (erro) {
    console.error("Falha ao chamar a IA:", erro.name);
    throw erro;
  } finally {
    clearTimeout(temporizador);
  }
  if (!respostaIa.ok) {
    console.error("IA respondeu com erro, status:", respostaIa.status);
    throw new Error(`ia-status-${respostaIa.status}`);
  }
  let dadosIa;
  try {
    dadosIa = await respostaIa.json();
  } catch {
    throw new Error("ia-resposta-invalida");
  }
  const conteudo = dadosIa?.choices?.[0]?.message?.content;
  // A maioria dos provedores devolve texto; alguns devolvem partes.
  const resposta = Array.isArray(conteudo)
    ? conteudo.map((parte) => (typeof parte?.text === "string" ? parte.text : "")).join("")
    : conteudo;
  if (typeof resposta !== "string" || !resposta.trim()) {
    throw new Error("ia-resposta-vazia");
  }
  return resposta.trim();
}

function receberCaco(req, res) {
  const responderErro = (status, erro) => responderJson(res, status, { erro });
  lerJson(req, res, responderErro, async (dados) => {
    const mensagem = dados && typeof dados === "object" ? dados.mensagem : undefined;
    const contexto = dados && typeof dados === "object" ? dados.contexto : undefined;
    if (typeof mensagem !== "string" || !mensagem.trim()) {
      return responderErro(400, "mensagem é obrigatória e deve ser texto");
    }
    if (contexto !== undefined && typeof contexto !== "string") {
      return responderErro(400, "contexto deve ser texto");
    }

    const mensagens = [
      { role: "system", content: PROMPT_SISTEMA_CACO },
      {
        role: "user",
        content:
          `Estatísticas atuais de quem está estudando:\n${contexto?.trim() || "(sem contexto)"}` +
          `\n\nMensagem:\n${mensagem.trim()}`,
      },
    ];
    const config = configIa();

    // 1) Chave própria, se existir: caminho confiável.
    if (config.chave) {
      try {
        const resposta = await chamarChat({
          url: config.url, modelo: config.modelo, chave: config.chave,
          mensagens, tempoLimiteMs: TEMPO_LIMITE_IA_MS,
        });
        return responderJson(res, 200, { resposta, modo: "chave" });
      } catch {
        // Cai para o gratuito; se ele também falhar, o cliente usa o local.
      }
    }

    // 2) Cadeia gratuita sem chave: um provedor cai/limita, o próximo assume.
    if (config.gratisLigado) {
      for (const [indice, provedor] of config.provedoresGratis.entries()) {
        if (indice > 0) await new Promise((r) => setTimeout(r, 600 * indice));
        try {
          const resposta = await chamarChat({
            url: provedor.url, modelo: provedor.modelo, chave: "",
            mensagens, tempoLimiteMs: TEMPO_LIMITE_GRATIS_MS,
          });
          return responderJson(res, 200, { resposta, modo: "gratis" });
        } catch {
          // Próximo provedor da cadeia.
        }
      }
    }

    // 3) Nada respondeu: erro genérico, cliente usa o fallback local.
    return responderErro(502, "ia-indisponivel");
  });
}

/* ---------------- arquivos estáticos ---------------- */

function servirEstatico(req, res, caminhoUrl) {
  let decodificado;
  try {
    decodificado = decodeURIComponent(caminhoUrl);
  } catch {
    return responderJson(res, 400, { ok: false, erro: "URL inválida" });
  }
  if (decodificado === "/") decodificado = "/index.html";

  const resolvido = path.resolve(RAIZ, "." + decodificado);
  const relativo = path.relative(RAIZ, resolvido);
  const segmentos = relativo.split(path.sep);

  // Segurança básica:
  // - nada fora da raiz do repositório (path traversal, ex.: /../segredo);
  // - nada da pasta server/ (o estado salvo e os temporários ficam fora do ar);
  // - nenhum arquivo/pasta oculto (.git, .gitignore etc.).
  if (
    relativo.startsWith(".." + path.sep) ||
    relativo === ".." ||
    path.isAbsolute(relativo) ||
    segmentos[0] === "server" ||
    segmentos.some((s) => s.startsWith("."))
  ) {
    return responderJson(res, 404, { ok: false, erro: "não encontrado" });
  }

  fs.stat(resolvido, (erro, info) => {
    if (erro) return responderJson(res, 404, { ok: false, erro: "não encontrado" });
    // Diretório: tenta o index.html de dentro dele.
    const arquivo = info.isDirectory() ? path.join(resolvido, "index.html") : resolvido;
    fs.readFile(arquivo, (erroLeitura, conteudo) => {
      if (erroLeitura) return responderJson(res, 404, { ok: false, erro: "não encontrado" });
      res.writeHead(200, {
        "Content-Type": TIPOS[path.extname(arquivo).toLowerCase()] || "application/octet-stream",
        "Content-Length": conteudo.length,
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(req.method === "HEAD" ? undefined : conteudo);
    });
  });
}

/* ---------------- servidor ---------------- */

const servidor = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");

  if (pathname === "/api/saude") {
    if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
    return responderJson(res, 200, { ok: true });
  }
  if (pathname === "/api/estado") {
    if (req.method === "GET") return responderJson(res, 200, lerEstadoSalvo());
    if (req.method === "PUT") return receberEstado(req, res);
    return responderJson(res, 405, { ok: false, erro: "método não permitido" });
  }
  if (pathname === "/api/caco") {
    if (req.method === "POST") return receberCaco(req, res);
    return responderJson(res, 405, { erro: "método não permitido" });
  }
  if (pathname.startsWith("/api/")) {
    return responderJson(res, 404, { ok: false, erro: "rota não encontrada" });
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    return responderJson(res, 405, { ok: false, erro: "método não permitido" });
  }
  servirEstatico(req, res, pathname);
});

servidor.listen(PORTA, () => {
  const config = configIa();
  const ia = config.chave
    ? "IA do Caco com chave própria (gratuito sem chave de reserva)"
    : config.gratisLigado
      ? "IA do Caco no modo gratuito sem chave (instável; chave própria é o caminho confiável)"
      : "IA do Caco desligada (respostas locais)";
  console.log(`Covil Dev no ar: http://localhost:${PORTA} (estado em server/estado.json; ${ia})`);
});
