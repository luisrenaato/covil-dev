// Conta opcional + consentimento de cookies do Covil Dev.
//
// - Sem conta, o app funciona 100% local (localStorage), como sempre.
// - Com conta (e-mail + senha no backend Node), o progresso e o perfil
//   sincronizam entre aparelhos, criptografados no servidor.
// - O ÚNICO cookie é o de sessão (essencial, HttpOnly, sem rastreamento,
//   sem anúncio, sem analytics). Mesmo assim pedimos consentimento claro:
//   recusar = uso local sem login, nada quebra.
// - No GitHub Pages (só arquivos estáticos) não há backend: login não
//   funciona lá, e a interface explica isso sem fingir que funciona.

const CHAVE_CONSENTIMENTO = "covil-dev-cookies-v1"; // "aceito" | "recusado"
const TIMEOUT_MS = 4000;

export function consentimentoCookies() {
  try { return localStorage.getItem(CHAVE_CONSENTIMENTO); } catch { return null; }
}
export function definirConsentimentoCookies(valor) {
  try {
    if (valor) localStorage.setItem(CHAVE_CONSENTIMENTO, valor);
    else localStorage.removeItem(CHAVE_CONSENTIMENTO);
  } catch { /* modo privado: vale só nesta aba */ }
}

async function chamarApi(caminho, opcoes = {}) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), TIMEOUT_MS);
  try {
    const resposta = await fetch(caminho, {
      credentials: "same-origin",
      ...opcoes,
      headers: { "Content-Type": "application/json", "X-Covil-Conta": "1",
                 ...(opcoes.headers ?? {}) },
      signal: controle.signal,
    });
    let dados = null;
    try { dados = await resposta.json(); } catch { /* resposta sem JSON */ }
    return { status: resposta.status, ok: resposta.ok, dados };
  } finally {
    clearTimeout(limite);
  }
}

/**
 * Estado da conta neste aparelho:
 * { backend: bool, contasAtivas: bool, logado: bool, email: string|null }
 * backend=false => página estática (GitHub Pages) ou servidor fora do ar.
 */
export async function verificarConta() {
  try {
    const { status, dados } = await chamarApi("/api/conta", { method: "GET" });
    if (status !== 200 || !dados?.ok) throw new Error("sem backend");
    return { backend: true, contasAtivas: Boolean(dados.contasAtivas),
             logado: Boolean(dados.logado), email: dados.email ?? null };
  } catch {
    return { backend: false, contasAtivas: false, logado: false, email: null };
  }
}

export async function cadastrar(email, senha) {
  const { ok, dados } = await chamarApi("/api/conta/cadastro", {
    method: "POST", body: JSON.stringify({ email, senha }),
  });
  if (!ok) throw new Error(dados?.erro || "Não consegui cadastrar agora. Tenta de novo.");
  return dados?.mensagem || "Conta criada. Agora é só entrar.";
}

export async function entrar(email, senha) {
  const { ok, dados } = await chamarApi("/api/conta/login", {
    method: "POST", body: JSON.stringify({ email, senha }),
  });
  if (!ok) throw new Error(dados?.erro || "E-mail ou senha não conferem. Confere e tenta de novo.");
  return { email: dados?.email ?? email };
}

export async function sair() {
  try {
    await chamarApi("/api/conta/logout", { method: "POST", body: "{}" });
  } catch { /* sem backend: a sessão local já acabou de qualquer forma */ }
}
