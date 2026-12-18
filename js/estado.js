// Estado do Covil Dev: localStorage é a base; o servidor é um bônus.
//
// - carregarEstado()/salvarEstado(estado): síncronos, como sempre — o app
//   abre e salva na hora, sem depender de rede.
// - Sincronização com o servidor só acontece LOGADO (conta opcional por
//   e-mail, ver js/conta.js): salvarEstado agenda um PUT /api/estado e
//   sincronizarEstado busca o estado da conta, mesclando com o local.
//   Sem login, sem servidor (GitHub Pages) ou sem consentimento de
//   cookies, nada sai do aparelho: vale só o localStorage, como sempre.
// - backendAtivo / onSyncChange(cb): a UI usa para mostrar se está
//   sincronizando (true depois da primeira resposta boa do servidor;
//   volta a false se uma tentativa falhar).

const CHAVE = "covil-dev-v1";
const URL_ESTADO = "/api/estado";
const TIMEOUT_MS = 1500; // curto: sincronizar nunca pode travar a abertura
const DEBOUNCE_MS = 800; // espera a poeira baixar antes de enviar

const padrao = {
  topicos: {},      // id -> {feito, status, confianca, notas, exercicios:{i:true}}
  flashcards: {},   // id -> {intervalo, proximaRevisao, revisoes}
  cardsProprios: [],// {id, frente, verso, bloco}
  pratica: {},      // id -> {codigo, resolvido, tentativas, autoavaliacao}
  historico: {},    // "2026-12-11" -> nº de ações de estudo no dia (ofensiva/evolução)
  cacoMensagens: [],// conversa com o Caco: {autor: "eu"|"caco", texto}
  simulados: [],    // tentativas de simulado TCE (histórico)
  bancoErros: {},   // questão -> {erros, acertos, ultimaRevisao, topicoId, area}
  discursivas: [],  // treinos discursivos com rubrica
  simuladoEmAndamento: null, // autosave do simulado (respostas + tempo)
  cronogramaFeitos: {}, // data ISO -> plano do dia cumprido
  avatar: { cor: "#b81f2d", acessorio: "" }, // cor do covil + acessório (legado)
  // Personagem do perfil: aparece no HUD e na recompensa/Doom.
  perfil: { nickname: "", personagem: "feliz", cor: "#b81f2d", acessorio: "", foto: "" },
  // Configurações do app: tema branco/preto + HUD e iluminação do Doom.
  configuracoes: { tema: "preto", doomHud: "completo", doomBrilho: 100, modoFoco: false,
    tamanhoFonte: "normal", movimento: "auto" },
};

/* ---------- sinal de sincronização para a UI ---------- */

export let backendAtivo = false;
let sessaoAtiva = false; // só sincroniza com conta logada + cookies aceitos
export function definirSessaoAtiva(ativa) {
  sessaoAtiva = Boolean(ativa);
  if (!sessaoAtiva) definirBackendAtivo(false);
}
export const sessaoEstaAtiva = () => sessaoAtiva;
const ouvintes = new Set();

/** Registra um callback chamado com true/false quando o backend muda de estado. Retorna a função para cancelar. */
export function onSyncChange(callback) {
  ouvintes.add(callback);
  return () => ouvintes.delete(callback);
}

function definirBackendAtivo(ativo) {
  if (backendAtivo === ativo) return;
  backendAtivo = ativo;
  for (const callback of ouvintes) {
    try { callback(ativo); } catch { /* ouvinte quebrado não quebra o app */ }
  }
}

/* ---------- leitura/escrita local (síncrona) ---------- */


function sanearSimuladoEmAndamento(valor) {
  if (!valor || typeof valor !== "object") return null;
  const sim = valor.sim;
  if (!sim || !Array.isArray(sim.questoes) || !sim.questoes.length) return null;
  if (!Array.isArray(valor.respostas)) return null;
  if (!sim.questoes.every((q) => q && typeof q.enunciado === "string"
      && Array.isArray(q.alternativas) && q.alternativas.length >= 2)) return null;
  return { ...valor,
    respostas: sim.questoes.map((q, i) =>
      Number.isInteger(valor.respostas[i])
        && valor.respostas[i] >= 0 && valor.respostas[i] < q.alternativas.length
        ? valor.respostas[i] : null),
    decorridoSegundos: Number.isFinite(Number(valor.decorridoSegundos))
      ? Math.max(0, Number(valor.decorridoSegundos)) : 0,
    revisao: Boolean(valor.revisao) };
}

// Cards próprios e mensagens do Caco podem vir de backup importado ou do
// servidor: nunca confiar em id/autor crus (vão parar em atributo/classe no
// innerHTML). Id fora do padrão ganha um novo (o conteúdo do card fica);
// autor fora de "eu" vira "caco"; conversa fica nas últimas 60, como no app.
const ID_SEGURO = /^[A-Za-z0-9_-]{1,80}$/;
function sanearCardsEMensagens(estado) {
  const vistos = new Set();
  estado.cardsProprios = (Array.isArray(estado.cardsProprios) ? estado.cardsProprios : [])
    .filter((c) => c && typeof c.frente === "string" && typeof c.verso === "string")
    .map((c, i) => {
      let id = typeof c.id === "string" && ID_SEGURO.test(c.id) ? c.id : `proprio-importado-${i}`;
      while (vistos.has(id)) id = `${id}-2`;
      vistos.add(id);
      return { ...c, id, bloco: typeof c.bloco === "string" ? c.bloco : "" };
    });
  estado.cacoMensagens = (Array.isArray(estado.cacoMensagens) ? estado.cacoMensagens : [])
    .filter((m) => m && typeof m.texto === "string")
    .slice(-60)
    .map((m) => ({ autor: m.autor === "eu" ? "eu" : "caco", texto: m.texto.slice(0, 8000) }));
  return estado;
}

export function carregarEstado() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return structuredClone(padrao);
    const carregado = { ...structuredClone(padrao), ...JSON.parse(bruto) };
    carregado.simuladoEmAndamento = sanearSimuladoEmAndamento(carregado.simuladoEmAndamento);
    return sanearCardsEMensagens(carregado);
  } catch {
    return structuredClone(padrao);
  }
}

function gravarLocal(estado) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch { /* modo privado / cota cheia: segue o jogo, o servidor pode salvar */ }
}

export function salvarEstado(estado) {
  gravarLocal(estado);
  agendarEnvio(estado);
}

/* ---------- sincronização com o servidor (opcional) ---------- */

let temporizador = null;
let estadoPendente = null;

function agendarEnvio(estado) {
  if (!sessaoAtiva) return; // sem login: fica só neste aparelho
  estadoPendente = estado;
  clearTimeout(temporizador);
  temporizador = setTimeout(enviarPendente, DEBOUNCE_MS);
}

async function enviarPendente() {
  if (!estadoPendente) return;
  const estado = estadoPendente;
  estadoPendente = null;
  try {
    const corpo = JSON.stringify(estado);
    const resposta = await fetchComTimeout(URL_ESTADO, {
      method: "PUT",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-Covil-Conta": "1" },
      body: corpo,
      // keepalive deixa o envio terminar mesmo se a aba fechar no meio;
      // o navegador limita o corpo nesse modo, então só para estados leves.
      keepalive: corpo.length < 60_000,
    });
    definirBackendAtivo(resposta.ok);
  } catch {
    definirBackendAtivo(false); // sem servidor: fallback local, sem drama
  }
}

// Se a aba fechar/esconder com envio agendado, tenta mandar na hora.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && estadoPendente) {
      clearTimeout(temporizador);
      enviarPendente();
    }
  });
}

function fetchComTimeout(url, opcoes = {}) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), TIMEOUT_MS);
  return fetch(url, { ...opcoes, signal: controle.signal })
    .finally(() => clearTimeout(limite));
}

/**
 * Busca o estado no servidor e mescla com o atual.
 * Retorna o estado mesclado (já gravado no localStorage) quando o servidor
 * tem algo salvo; retorna null quando não há servidor ou nada salvo — nesse
 * caso a UI mantém o estado local (e, se o servidor respondeu vazio, o
 * estado local é enviado para semear a sincronização).
 */
export async function sincronizarEstado(estadoAtual) {
  if (!sessaoAtiva) return null;
  let doServidor;
  try {
    const resposta = await fetchComTimeout(URL_ESTADO, { credentials: "same-origin" });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    doServidor = await resposta.json();
  } catch {
    definirBackendAtivo(false);
    return null;
  }
  definirBackendAtivo(true);

  if (!doServidor || typeof doServidor !== "object" || !Object.keys(doServidor).length) {
    agendarEnvio(estadoAtual); // servidor vazio: sobe o que já existe local
    return null;
  }

  const mesclado = mesclar(estadoAtual, doServidor);
  gravarLocal(mesclado);
  agendarEnvio(mesclado); // devolve o mesclado para os dois lados convergirem
  return mesclado;
}

// Mescla rasa por seção: nos mapas por id (topicos/flashcards/pratica) o
// servidor vence id a id, mas ids que só existem localmente são mantidos;
// cardsProprios é a união por id. Nada de progresso se perde na sincronia.
function mesclar(local, servidor) {
  const mesclado = { ...structuredClone(padrao), ...local, ...servidor };
  for (const secao of ["topicos", "flashcards", "pratica", "historico", "bancoErros", "cronogramaFeitos"]) {
    mesclado[secao] = { ...(local?.[secao] ?? {}), ...(servidor?.[secao] ?? {}) };
  }
  const cards = new Map();
  for (const card of [...(local?.cardsProprios ?? []), ...(servidor?.cardsProprios ?? [])]) {
    if (card?.id) cards.set(card.id, card);
  }
  mesclado.cardsProprios = [...cards.values()];
  // Avatar/perfil: o local vence (foi a última escolha neste aparelho).
  mesclado.avatar = { ...(servidor?.avatar ?? {}), ...(local?.avatar ?? {}) };
  mesclado.perfil = { ...(servidor?.perfil ?? {}), ...(local?.perfil ?? {}) };
  // Conversa com o Caco: fica a mais longa dos dois lados.
  for (const secao of ["simulados", "discursivas"]) {
    const porId = new Map();
    for (const item of [...(local?.[secao] ?? []), ...(servidor?.[secao] ?? [])])
      if (item?.id) porId.set(item.id, item);
    mesclado[secao] = [...porId.values()].slice(-100);
  }
  mesclado.cacoMensagens =
    (servidor?.cacoMensagens?.length ?? 0) > (local?.cacoMensagens?.length ?? 0)
      ? servidor.cacoMensagens : (local?.cacoMensagens ?? []);
  return sanearCardsEMensagens(mesclado);
}

/* ---------- exportar / importar progresso ----------
   Backup em JSON pra não perder tudo se limpar o navegador (GitHub
   Pages não tem servidor). O arquivo leva o estado inteiro — incluindo
   perfil/foto e conversa com o Caco — então é pra guardar, não postar. */
export function exportarEstado(estado) {
  return JSON.stringify({
    app: "covil-dev", tipo: "backup-progresso", versao: 1,
    exportadoEm: new Date().toISOString(), estado,
  }, null, 2);
}

const ehObjeto = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);

/** Valida um backup (texto JSON) e devolve o estado pronto pra usar.
    Lança Error com mensagem amigável se o arquivo não servir. */
export function importarEstado(texto) {
  let dados;
  try { dados = JSON.parse(texto); }
  catch { throw new Error("Esse arquivo não é um JSON válido."); }
  const bruto = ehObjeto(dados?.estado) ? dados.estado : dados;
  if (!ehObjeto(bruto) || (!ehObjeto(bruto.topicos) && !ehObjeto(bruto.flashcards)))
    throw new Error("Não parece um backup do Covil Dev (sem progresso dentro).");
  const estado = { ...structuredClone(padrao), ...bruto };
  estado.simuladoEmAndamento = sanearSimuladoEmAndamento(bruto.simuladoEmAndamento);
  if (!ehObjeto(estado.topicos)) estado.topicos = {};
  // Confiança importada sem atividade não entra como 10/10.
  for (const [id, topico] of Object.entries(estado.topicos ?? {})) {
    if (!topico || typeof topico !== "object") { delete estado.topicos[id]; continue; }
    if (topico && typeof topico === "object") {
      for (const reg of Object.values(topico.atividade ?? {})) {
        if (reg && typeof reg.nota === "number")
          reg.nota = Math.min(100, Math.max(0, reg.nota));
      }
      const notas = Object.values(topico.atividade ?? {})
        .map((r) => r?.nota).filter((n) => typeof n === "number");
      if (!notas.length) { topico.feito = false;
        if (topico.status === "Concluído") topico.status = "Estudando"; }
      const teto = notas.length
        ? Math.min(10, Math.round(notas.reduce((a, b) => a + b, 0) / notas.length / 10) + 2)
        : 3;
      topico.confianca = Math.min(Math.max(0, Number(topico.confianca) || 0), teto);
    }
  }
  for (const secao of ["topicos", "flashcards", "pratica", "historico", "bancoErros", "cronogramaFeitos"])
    if (!ehObjeto(estado[secao])) estado[secao] = {};
  if (!Array.isArray(estado.cardsProprios)) estado.cardsProprios = [];
  if (!Array.isArray(estado.cacoMensagens)) estado.cacoMensagens = [];
  for (const secao of ["simulados", "discursivas"])
    estado[secao] = Array.isArray(estado[secao])
      ? estado[secao].filter((x) => x && typeof x === "object") : [];
  sanearCardsEMensagens(estado);
  for (const secao of ["flashcards", "pratica"]) {
    for (const [id, valor] of Object.entries(estado[secao]))
      if (!valor || typeof valor !== "object") delete estado[secao][id];
  }
  for (const secao of ["avatar", "perfil", "configuracoes"])
    estado[secao] = { ...structuredClone(padrao[secao]), ...(ehObjeto(bruto[secao]) ? bruto[secao] : {}) };
  if (estado.perfil.foto && !/^data:image\/(png|jpeg|webp);base64,/.test(estado.perfil.foto))
    estado.perfil.foto = "";
  estado.perfil.nickname = String(estado.perfil.nickname ?? "").slice(0, 30);
  if (!["auto", "branco", "preto"].includes(estado.configuracoes.tema))
    estado.configuracoes.tema = "preto";
  if (!["normal", "grande", "extra"].includes(estado.configuracoes.tamanhoFonte))
    estado.configuracoes.tamanhoFonte = "normal";
  if (!["auto", "reduzido"].includes(estado.configuracoes.movimento))
    estado.configuracoes.movimento = "auto";
  estado.configuracoes.horasEstudoDia =
    Math.min(8, Math.max(1, Number(estado.configuracoes.horasEstudoDia) || 2));
  estado.discursivaEmAndamento =
    estado.discursivaEmAndamento?.temaId && typeof estado.discursivaEmAndamento.texto === "string"
      ? estado.discursivaEmAndamento : null;
  return estado;
}
