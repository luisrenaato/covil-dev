// Covil Dev — backend opcional de sincronização (Node puro, zero dependências).
//
// Serve os arquivos estáticos da raiz do repositório e expõe uma API mínima
// para guardar o estado do app (o mesmo objeto que o navegador salva no
// localStorage), permitindo continuar de onde parou em outro aparelho.
// Também expõe POST /api/caco: o agente Caco com IA opcional, ativado só se
// a variável de ambiente COVIL_IA_CHAVE estiver definida (veja o README).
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
const TEMPO_LIMITE_IA_MS = 30 * 1000; // teto de espera pela resposta da IA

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
  "Você é o Caco, parceiro de estudos dev do Covil Dev.",
  "Responda em português direto, sem enrolação, um passo de cada vez:",
  "nada de despejar um plano inteiro de uma vez — proponha o próximo passo",
  "concreto e pare para a pessoa fazer ou responder.",
  "Junto da mensagem vem um resumo das estatísticas de estudo da pessoa;",
  "use esses números para recomendar o próximo passo (o que revisar, o que",
  "avançar, onde ela está travando) em vez de dar conselho genérico.",
  "Tire dúvidas sobre a trilha do Covil Dev — base (fundamentos de",
  "programação), faculdade e concurso — e sobre o conteúdo que ela estiver",
  "estudando. Se não souber algo, diga que não sabe em vez de inventar.",
].join(" ");

// Configuração lida do ambiente a cada chamada. A chave nunca aparece no
// código, nas respostas nem nos logs — só vai no cabeçalho da chamada à IA.
function configIa() {
  return {
    chave: process.env.COVIL_IA_CHAVE || "",
    url: process.env.COVIL_IA_URL || "https://api.openai.com/v1/chat/completions",
    modelo: process.env.COVIL_IA_MODELO || "gpt-4o-mini",
  };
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

    const { chave, url, modelo } = configIa();
    if (!chave) {
      // Sem IA configurada: o frontend cai nas respostas locais do Caco.
      return responderErro(501, "ia-nao-configurada");
    }

    const controle = new AbortController();
    const temporizador = setTimeout(() => controle.abort(), TEMPO_LIMITE_IA_MS);
    let respostaIa;
    try {
      respostaIa = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${chave}`,
        },
        body: JSON.stringify({
          model: modelo,
          messages: [
            { role: "system", content: PROMPT_SISTEMA_CACO },
            {
              role: "user",
              content:
                `Estatísticas atuais de quem está estudando:\n${contexto?.trim() || "(sem contexto)"}` +
                `\n\nMensagem:\n${mensagem.trim()}`,
            },
          ],
        }),
        signal: controle.signal,
      });
    } catch (erro) {
      // Só o nome do erro no log: nada de cabeçalhos ou chave.
      console.error("Falha ao chamar a IA:", erro.name);
      if (erro.name === "AbortError") return responderErro(504, "ia-tempo-esgotado");
      return responderErro(502, "ia-indisponivel");
    } finally {
      clearTimeout(temporizador);
    }

    if (!respostaIa.ok) {
      // O corpo do erro do provedor não é repassado (pode trazer detalhes
      // da conta); fica só o status no log do servidor.
      console.error("IA respondeu com erro, status:", respostaIa.status);
      return responderErro(502, "ia-indisponivel");
    }

    let dadosIa;
    try {
      dadosIa = await respostaIa.json();
    } catch {
      return responderErro(502, "ia-indisponivel");
    }
    const conteudo = dadosIa?.choices?.[0]?.message?.content;
    // A maioria dos provedores devolve texto; alguns devolvem partes.
    const resposta = Array.isArray(conteudo)
      ? conteudo.map((parte) => (typeof parte?.text === "string" ? parte.text : "")).join("")
      : conteudo;
    if (typeof resposta !== "string" || !resposta.trim()) {
      return responderErro(502, "ia-indisponivel");
    }
    responderJson(res, 200, { resposta: resposta.trim() });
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
  const ia = configIa().chave ? "IA do Caco ligada" : "IA do Caco desligada (sem COVIL_IA_CHAVE)";
  console.log(`Covil Dev no ar: http://localhost:${PORTA} (estado em server/estado.json; ${ia})`);
});
