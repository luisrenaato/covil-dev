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
// Conta é opcional: sem login, o app funciona local (localStorage) e o
// servidor não guarda nada seu. Com login (e-mail + senha), o estado é
// salvo por usuário, criptografado em repouso (AES-256-GCM, chave só na
// variável COVIL_CHAVE_DADOS). Sem essa chave, cadastro/login ficam
// desligados — nunca salvamos dado de conta em texto puro. Veja SECURITY.md.

const http = require("node:http");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.resolve(__dirname, ".."); // raiz do repositório
const ARQUIVO_CONTAS = path.join(__dirname, "dados-contas.json"); // fora do Git
const SESSAO_DIAS = 30;
const COOKIE_SESSAO = "covil_sessao";
const LIMITE_CORPO = 2 * 1024 * 1024; // ~2 MB, folga de sobra para o estado
const PORTA = Number(process.env.PORT) || 8000;
const TEMPO_LIMITE_IA_MS = 30 * 1000; // teto de espera pela IA com chave
const TEMPO_LIMITE_GRATIS_MS = 12 * 1000; // teto por provedor gratuito sem chave
const LIMITE_MENSAGEM = 4000; // caracteres da pergunta ao Caco
const LIMITE_CONTEXTO = 8000; // caracteres das estatísticas enviadas

/* ---------------- segurança ---------------- */
// Headers em toda resposta. CSP pensada para este app: scripts/estilos só
// do próprio site (+ Google Fonts e o CDN do Pyodide, que a prática usa),
// ninguém embute este app (frame-ancestors), sem objetos embutidos, e o
// nenhum iframe de terceiros (frame-src 'none').
const HEADERS_SEGURANCA = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' https://cdn.jsdelivr.net https://v8.js-dos.com 'wasm-unsafe-eval'",
    "style-src 'self' https://fonts.googleapis.com https://v8.js-dos.com 'unsafe-inline'",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "connect-src 'self' https://text.pollinations.ai https://api.llm7.io https://cdn.jsdelivr.net https://v8.js-dos.com",
    "worker-src 'self' blob: https://cdn.jsdelivr.net https://v8.js-dos.com",
    "media-src 'self' blob: data:",
    "child-src 'self' blob:",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), fullscreen=(self)",
  "Cross-Origin-Opener-Policy": "same-origin",
};
// Rate limit simples em memória, por IP e rota (janela fixa de 1 minuto).
// Não é defesa contra ataque distribuído; é freio contra abuso acidental
// e contra gastar a cota da IA. Atrás de proxy, ajuste com cuidado:
// X-Forwarded-For só é confiável se o proxy for seu.
const LIMITES_ROTA = { "/api/caco": 20, "/api/estado": 120, "/api/conta/login": 10, "/api/conta/cadastro": 10, "/api/conta/logout": 30 };
const janelas = new Map();
function rateLimitOk(req, rota) {
  const limite = LIMITES_ROTA[rota];
  if (!limite) return true;
  const ip = req.socket.remoteAddress || "desconhecido";
  const chave = `${rota}:${ip}`;
  const agora = Date.now();
  const janela = janelas.get(chave);
  if (!janela || agora - janela.inicio >= 60_000) {
    janelas.set(chave, { inicio: agora, contagem: 1 });
    return true;
  }
  janela.contagem++;
  return janela.contagem <= limite;
}
setInterval(() => {
  const agora = Date.now();
  for (const [chave, janela] of janelas)
    if (agora - janela.inicio >= 60_000) janelas.delete(chave);
}, 60_000).unref();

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

function responderJson(res, status, objeto, headersExtras = {}) {
  const corpo = JSON.stringify(objeto);
  res.writeHead(status, {
    ...HEADERS_SEGURANCA,
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(corpo),
    "Cache-Control": "no-store",
    ...headersExtras,
  });
  res.end(corpo);
}


/* ---------------- contas opcionais (e-mail + senha) ----------------
   - Senha: scrypt com salt aleatório por usuário (nunca texto puro).
   - Sessão: token aleatório de 32 bytes no cookie HttpOnly; no servidor
     guardamos só o HASH do token, com expiração. Vazou o arquivo, não
     dá pra forjar sessão nem ler senha.
   - Dados do usuário (estado + perfil): AES-256-GCM com chave de 32 bytes
     vinda SÓ de COVIL_CHAVE_DADOS (base64 ou hex). Sem chave válida,
     conta fica desligada (503) em vez de salvar em texto puro.
   - E-mail não fica em texto puro no disco: a busca é por HMAC do e-mail
     normalizado; o e-mail em si vai dentro do bloco criptografado. */

function chaveDados() {
  const bruta = (process.env.COVIL_CHAVE_DADOS || "").trim();
  if (!bruta) return null;
  let chave = null;
  if (/^[0-9a-fA-F]{64}$/.test(bruta)) chave = Buffer.from(bruta, "hex");
  else {
    try { chave = Buffer.from(bruta, "base64"); } catch { chave = null; }
  }
  return chave && chave.length === 32 ? chave : null;
}
const contasAtivas = () => Boolean(chaveDados());
const sha256 = (texto) => crypto.createHash("sha256").update(texto).digest("hex");
const idDoEmail = (email) =>
  crypto.createHmac("sha256", chaveDados()).update(email).digest("hex");

function cifrarDados(idUsuario, objeto) {
  const iv = crypto.randomBytes(12);
  const cifra = crypto.createCipheriv("aes-256-gcm", chaveDados(), iv);
  cifra.setAAD(Buffer.from(idUsuario));
  const conteudo = Buffer.concat([
    cifra.update(JSON.stringify(objeto), "utf8"), cifra.final(),
  ]);
  return { iv: iv.toString("base64"), tag: cifra.getAuthTag().toString("base64"),
           conteudo: conteudo.toString("base64") };
}
function decifrarDados(idUsuario, bloco) {
  if (!bloco) return null;
  const decifra = crypto.createDecipheriv(
    "aes-256-gcm", chaveDados(), Buffer.from(bloco.iv, "base64"));
  decifra.setAAD(Buffer.from(idUsuario));
  decifra.setAuthTag(Buffer.from(bloco.tag, "base64"));
  const texto = Buffer.concat([
    decifra.update(Buffer.from(bloco.conteudo, "base64")), decifra.final(),
  ]).toString("utf8");
  return JSON.parse(texto);
}

function lerContas() {
  try {
    const dados = JSON.parse(fs.readFileSync(ARQUIVO_CONTAS, "utf8"));
    if (dados && typeof dados === "object" && dados.usuarios) return dados;
  } catch { /* ainda não existe */ }
  return { versao: 1, usuarios: {} };
}
let filaContas = Promise.resolve();
// Muta o banco de contas em fila (sem corrida entre requisições) e persiste.
async function comContas(mutador) {
  let resultado;
  const tarefa = filaContas.then(async () => {
    const contas = lerContas();
    resultado = mutador(contas);
    if (resultado?.salvar) {
      const temporario = path.join(__dirname,
        `.dados-contas.json.tmp-${process.pid}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`);
      await fs.promises.writeFile(temporario, JSON.stringify(contas),
        { encoding: "utf8", mode: 0o600 });
      await fs.promises.rename(temporario, ARQUIVO_CONTAS);
    }
  });
  filaContas = tarefa.catch(() => {});
  await tarefa;
  return resultado;
}

const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
function hashSenha(senha, salt = crypto.randomBytes(16)) {
  return new Promise((resolve, reject) =>
    crypto.scrypt(senha, salt, 64, SCRYPT, (erro, derivado) =>
      erro ? reject(erro)
           : resolve({ salt: salt.toString("base64"),
                       hash: derivado.toString("base64"), ...SCRYPT, maxmem: undefined })));
}
async function senhaConfere(senha, registro) {
  const derivado = await new Promise((resolve, reject) =>
    crypto.scrypt(senha, Buffer.from(registro.salt, "base64"), 64,
      { N: registro.N, r: registro.r, p: registro.p, maxmem: SCRYPT.maxmem },
      (erro, d) => (erro ? reject(erro) : resolve(d))));
  const esperado = Buffer.from(registro.hash, "base64");
  return derivado.length === esperado.length &&
    crypto.timingSafeEqual(derivado, esperado);
}
// Hash descartável para gastar o mesmo tempo quando o e-mail não existe
// (não entrega, pelo relógio, se a conta existe ou não).
const HASH_FALSO = { salt: Buffer.alloc(16, 7).toString("base64"),
  hash: Buffer.alloc(64, 9).toString("base64"), N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p };

const emailValido = (e) => typeof e === "string" && e.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const normalizarEmail = (e) => e.trim().toLowerCase();
const senhaValida = (s) => typeof s === "string" && s.length >= 10 && s.length <= 128;

function httpsNaFrente(req) {
  // Secure só sob HTTPS de verdade. Atrás de proxy reverso seu, defina
  // COVIL_COOKIE_SECURE=1 (não confiamos em X-Forwarded-For/Proto de estranho).
  return Boolean(req.socket.encrypted) || process.env.COVIL_COOKIE_SECURE === "1";
}
function cookieSessao(req, token, maxAgeSegundos) {
  return `${COOKIE_SESSAO}=${token}; HttpOnly; SameSite=Lax; Path=/; ` +
    `Max-Age=${maxAgeSegundos}${httpsNaFrente(req) ? "; Secure" : ""}`;
}
function tokenDaRequisicao(req) {
  for (const parte of String(req.headers.cookie || "").split(";")) {
    const [nome, ...resto] = parte.trim().split("=");
    if (nome === COOKIE_SESSAO) return resto.join("=");
  }
  return "";
}
// Devolve { id, usuario } da sessão válida, ou null. Limpa sessão vencida.
function usuarioDaSessao(req) {
  if (!contasAtivas()) return null;
  const token = tokenDaRequisicao(req);
  if (!token) return null;
  const hashToken = sha256(token);
  const contas = lerContas();
  for (const [id, usuario] of Object.entries(contas.usuarios)) {
    const sessao = usuario.sessoes?.[hashToken];
    if (sessao && sessao.expira > Date.now()) return { id, usuario };
  }
  return null;
}
// Anti-CSRF além do SameSite=Lax: mutação exige header próprio (site de
// terceiro não consegue mandar sem preflight) e Origin, se vier, do mesmo host.
function csrfOk(req) {
  if (req.headers["x-covil-conta"] !== "1") return false;
  const origem = req.headers.origin;
  if (!origem) return true;
  try { return new URL(origem).host === req.headers.host; } catch { return false; }
}
const ERRO_GENERICO_LOGIN = "E-mail ou senha não conferem. Confere e tenta de novo.";
const MSG_CADASTRO = "Se esse e-mail puder ser cadastrado, a conta foi criada. Agora é só entrar com e-mail e senha.";

function receberCadastro(req, res) {
  const erro = (status, msg) => responderJson(res, status, { ok: false, erro: msg });
  if (!contasAtivas())
    return erro(503, "Conta desligada neste servidor (falta a chave de criptografia). O app segue funcionando local, sem login.");
  lerJson(req, res, erro, async (dados) => {
    const email = normalizarEmail(String(dados?.email ?? ""));
    const senha = dados?.senha;
    if (!emailValido(email)) return erro(400, "E-mail inválido.");
    if (!senhaValida(senha)) return erro(400, "Senha precisa ter de 10 a 128 caracteres.");
    const id = idDoEmail(email);
    const jaExiste = Boolean(lerContas().usuarios[id]);
    // Mesmo trabalho (scrypt) exista ou não a conta, e mesma resposta:
    // ninguém descobre por aqui quais e-mails têm conta (anti-enumeração).
    const registro = await hashSenha(senha);
    if (!jaExiste) {
      await comContas((contas) => {
        if (contas.usuarios[id]) return { salvar: false };
        contas.usuarios[id] = {
          senha: registro, criadoEm: new Date().toISOString(), sessoes: {},
          dados: cifrarDados(id, { email, estado: null }),
        };
        return { salvar: true };
      });
    }
    responderJson(res, 201, { ok: true, mensagem: MSG_CADASTRO });
  });
}

function receberLogin(req, res) {
  const erro = (status, msg) => responderJson(res, status, { ok: false, erro: msg });
  if (!contasAtivas())
    return erro(503, "Conta desligada neste servidor (falta a chave de criptografia). O app segue funcionando local, sem login.");
  lerJson(req, res, erro, async (dados) => {
    const email = normalizarEmail(String(dados?.email ?? ""));
    const senha = typeof dados?.senha === "string" ? dados.senha : "";
    const id = emailValido(email) ? idDoEmail(email) : null;
    const usuario = id ? lerContas().usuarios[id] : null;
    const confere = await senhaConfere(senha || "senha-invalida",
      usuario?.senha ?? HASH_FALSO).catch(() => false);
    if (!usuario || !confere) return erro(401, ERRO_GENERICO_LOGIN);
    const token = crypto.randomBytes(32).toString("base64url");
    const expira = Date.now() + SESSAO_DIAS * 24 * 60 * 60 * 1000;
    await comContas((contas) => {
      const u = contas.usuarios[id];
      if (!u) return { salvar: false };
      u.sessoes ??= {};
      for (const [h, s] of Object.entries(u.sessoes))
        if (s.expira <= Date.now()) delete u.sessoes[h];
      u.sessoes[sha256(token)] = { criadaEm: Date.now(), expira };
      return { salvar: true };
    });
    let emailSalvo = email;
    try { emailSalvo = decifrarDados(id, usuario.dados)?.email ?? email; } catch { /* mantém */ }
    responderJson(res, 200, { ok: true, logado: true, email: emailSalvo },
      { "Set-Cookie": cookieSessao(req, token, SESSAO_DIAS * 24 * 60 * 60) });
  });
}

async function receberLogout(req, res) {
  const token = tokenDaRequisicao(req);
  if (token && contasAtivas()) {
    const hashToken = sha256(token);
    await comContas((contas) => {
      let mudou = false;
      for (const usuario of Object.values(contas.usuarios))
        if (usuario.sessoes?.[hashToken]) { delete usuario.sessoes[hashToken]; mudou = true; }
      return { salvar: mudou };
    });
  }
  responderJson(res, 200, { ok: true, logado: false },
    { "Set-Cookie": cookieSessao(req, "", 0) });
}

function responderConta(req, res) {
  const sessao = usuarioDaSessao(req);
  if (!sessao)
    return responderJson(res, 200,
      { ok: true, logado: false, contasAtivas: contasAtivas() });
  let email = null;
  try { email = decifrarDados(sessao.id, sessao.usuario.dados)?.email ?? null; }
  catch { /* chave trocada: sessão vale, e-mail não decifra */ }
  responderJson(res, 200,
    { ok: true, logado: true, contasAtivas: true, email });
}

/* ---------------- API de estado (por usuário, criptografado) ---------------- */

function lerEstadoDoUsuario(sessao) {
  try {
    return decifrarDados(sessao.id, sessao.usuario.dados)?.estado ?? {};
  } catch {
    return {}; // chave trocada/corrompido: não vaza nada, começa vazio
  }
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

function validarEstado(estado) {
  if (!estado || typeof estado !== "object" || Array.isArray(estado))
    return "o estado deve ser um objeto JSON";
  const secoesObjeto = ["topicos", "flashcards", "pratica", "historico", "avatar", "perfil"];
  const secoesLista = ["cardsProprios", "cacoMensagens"];
  for (const [chave, valor] of Object.entries(estado)) {
    if (secoesObjeto.includes(chave)) {
      if (!valor || typeof valor !== "object" || Array.isArray(valor))
        return `seção ${chave} deve ser objeto`;
    } else if (secoesLista.includes(chave)) {
      if (!Array.isArray(valor) || valor.length > 5000)
        return `seção ${chave} deve ser lista`;
    } else return `seção desconhecida: ${chave}`;
  }
  // Perfil: nickname curto, personagem conhecido, foto pequena e de imagem.
  const perfil = estado.perfil;
  if (perfil) {
    if (perfil.nickname !== undefined &&
        (typeof perfil.nickname !== "string" || perfil.nickname.length > 30))
      return "nickname deve ter até 30 caracteres";
    if (perfil.personagem !== undefined &&
        !["caco", "slayer", "imp", "cacodemon", "esqueleto"].includes(perfil.personagem))
      return "personagem desconhecido";
    if (perfil.foto) {
      if (typeof perfil.foto !== "string" || perfil.foto.length > 400_000 ||
          !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(perfil.foto))
        return "foto deve ser imagem png/jpeg/webp pequena";
    }
  }
  if (JSON.stringify(estado).length > 1_500_000) return "estado grande demais";
  return null;
}

function receberEstado(req, res, sessao) {
  const responderErro = (status, erro) => responderJson(res, status, { ok: false, erro });
  lerJson(req, res, responderErro, async (estado) => {
    const problema = validarEstado(estado);
    if (problema) return responderErro(problema.includes("grande") ? 413 : 400, problema);
    try {
      await comContas((contas) => {
        const usuario = contas.usuarios[sessao.id];
        if (!usuario) return { salvar: false };
        let email = null;
        try { email = decifrarDados(sessao.id, usuario.dados)?.email ?? null; } catch { /* */ }
        usuario.dados = cifrarDados(sessao.id, { email, estado });
        return { salvar: true };
      });
      responderJson(res, 200, { ok: true });
    } catch (erro) {
      console.error("Falha ao salvar o estado:", erro.name);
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
    if (mensagem.length > LIMITE_MENSAGEM) {
      return responderErro(413, `mensagem maior que ${LIMITE_MENSAGEM} caracteres`);
    }
    if ((contexto ?? "").length > LIMITE_CONTEXTO) {
      return responderErro(413, `contexto maior que ${LIMITE_CONTEXTO} caracteres`);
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
        ...HEADERS_SEGURANCA,
        "Content-Type": TIPOS[path.extname(arquivo).toLowerCase()] || "application/octet-stream",
        "Content-Length": conteudo.length,
        "Cache-Control": "no-cache",
      });
      res.end(req.method === "HEAD" ? undefined : conteudo);
    });
  });
}

/* ---------------- servidor ---------------- */

const servidor = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (pathname.startsWith("/api/") && !rateLimitOk(req, pathname)) {
    res.setHeader("Retry-After", "60");
    return responderJson(res, 429, { ok: false, erro: "muitas requisições, tenta daqui a pouco" });
  }
  if ((req.method === "POST" || req.method === "PUT") && pathname.startsWith("/api/")) {
    const tipo = String(req.headers["content-type"] ?? "");
    if (!tipo.toLowerCase().startsWith("application/json")) {
      return responderJson(res, 415, { ok: false, erro: "Content-Type deve ser application/json" });
    }
  }

  if (pathname === "/api/saude") {
    if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
    return responderJson(res, 200, { ok: true });
  }
  if (pathname === "/api/conta") {
    if (req.method === "GET") return responderConta(req, res);
    return responderJson(res, 405, { ok: false, erro: "método não permitido" });
  }
  if (["/api/conta/cadastro", "/api/conta/login", "/api/conta/logout"].includes(pathname)) {
    if (req.method !== "POST")
      return responderJson(res, 405, { ok: false, erro: "método não permitido" });
    if (!csrfOk(req))
      return responderJson(res, 403, { ok: false, erro: "requisição recusada" });
    if (pathname.endsWith("cadastro")) return receberCadastro(req, res);
    if (pathname.endsWith("login")) return receberLogin(req, res);
    return receberLogout(req, res);
  }
  if (pathname === "/api/estado") {
    // Estado no servidor é por conta: sem sessão, nada é lido nem salvo
    // aqui (o app segue local no navegador, como sempre).
    const sessao = usuarioDaSessao(req);
    if (!sessao)
      return responderJson(res, 401, { ok: false, erro: "entre na sua conta para sincronizar" });
    if (req.method === "GET") return responderJson(res, 200, lerEstadoDoUsuario(sessao));
    if (req.method === "PUT") {
      if (!csrfOk(req))
        return responderJson(res, 403, { ok: false, erro: "requisição recusada" });
      return receberEstado(req, res, sessao);
    }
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
  console.log(`Covil Dev no ar: http://localhost:${PORTA} (${contasAtivas()
    ? "conta opcional ativa, dados criptografados em server/dados-contas.json"
    : "conta desligada: defina COVIL_CHAVE_DADOS para ativar login; uso local normal"}; ${ia})`);
});
