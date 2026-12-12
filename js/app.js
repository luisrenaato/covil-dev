// Covil Dev — app principal: tópicos, flashcards e prática.
// Sem framework, sem build: abre com qualquer servidor estático.
import { BLOCOS, carregarTopicos } from "./dados.js?v=20261212ai";
import { carregarEstado, salvarEstado, sincronizarEstado, onSyncChange, definirSessaoAtiva, exportarEstado, importarEstado } from "./estado.js?v=20261212bk";
import { consentimentoCookies, definirConsentimentoCookies, verificarConta, cadastrar, entrar, sair } from "./conta.js?v=20261212ai";
import { carregarExercicios, exerciciosDoTopico } from "./exercicios.js?v=20261212ai";
import { gerarCards, filaDoDia, avaliar, cardsLiberados, LIMITE_NOVOS_DIA } from "./flashcards.js?v=20261212bk";
import { DESAFIOS, rodarTestes, rodarTestesPython } from "./pratica.js?v=20261212ai";
import { estatisticas, perguntarAoCaco } from "./caco.js?v=20261212ai";
import { gerarAtividade, corrigirResposta, corrigirObjetiva, avaliarNivel, registrarTentativa, podeConcluir, NOTA_MINIMA_CONCLUSAO } from "./atividade.js?v=20261212bk";
import { criarJogo, temaDoJogo } from "./jogo.js?v=20261212ai";
import { limitarBolinha, grudarBorda, posicaoPainel } from "./caco-posicao.js?v=20261212ai";
import { tocarSom, alternarSom, somAtivo } from "./sons.js?v=20261212ai";

let estado = carregarEstado();
let mapaExercicios = {};
let topicos = [];
let blocoAtivo = "base";
let baralhoAtivo = "base";
let fila = [];
let cardAtual = null;
let mostrarVerso = false;
let desafioAberto = null;
let topicoAberto = null;
let areaAberta = null; // { bloco, area } da página de área aberta

const $ = (id) => document.getElementById(id);
const escapar = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const estadoTopico = (id) => (estado.topicos[id] ??= {
  feito: false, status: "Não iniciado", confianca: 0, notas: "", exercicios: {}, atividade: {},
});
const salvar = () => salvarEstado(estado);
// Registra atividade do dia (ofensiva e evolução no Perfil/Desempenho).
function registrarAtividade() {
  const hoje = new Date().toISOString().slice(0, 10);
  estado.historico ??= {};
  estado.historico[hoje] = (estado.historico[hoje] ?? 0) + 1;
}

/* ---------- perfil de personagem + conta opcional ---------- */
// Personagens de jogo selecionáveis (só no Perfil; refletem no HUD e no Doom).
const PERSONAGENS = {
  feliz: { nome: "Feliz", img: "assets/caras/feliz.png?v=20261212ai" },
  pensando: { nome: "Pensando", img: "assets/caras/pensando.png?v=20261212ai" },
  comemorando: { nome: "Comemorando", img: "assets/caras/comemorando.png?v=20261212ai" },
  cansado: { nome: "Cansado", img: "assets/caras/cansado.png?v=20261212ai" },
  dormindo: { nome: "Dormindo", img: "assets/caras/dormindo.png?v=20261212ai" },
  apaixonado: { nome: "Apaixonado", img: "assets/caras/apaixonado.png?v=20261212ai" },
  surpreso: { nome: "Surpreso", img: "assets/caras/surpreso.png?v=20261212ai" },
  lendo: { nome: "Lendo", img: "assets/caras/lendo.png?v=20261212ai" },
};
// Acessorios: SO o elemento desenhado (coroa, chapeu, elmo) extraido das
// carinhas do Drive, no traco do Luis. Sem icone pixel/emoji por cima.
// Oculos/bone/fone nao extraem limpos do desenho, entao sairam (pedido dele).
const ACESSORIOS = {
  "": { nome: "Nenhum", img: "" },
  coroa: { nome: "Coroa", img: "assets/acessorios/coroa.png?v=20261212bc" },
  chapeu: { nome: "Chapéu de mago", img: "assets/acessorios/mago.png?v=20261212bc" },
  cavaleiro: { nome: "Elmo", img: "assets/acessorios/capacete.png?v=20261212bc" },
};
const acessorioImg = (id) => ACESSORIOS[id]?.img ?? "";
function acessorioHtml() {
  const id = perfil().acessorio;
  const img = acessorioImg(id);
  return img ? `<img class="acessorio-elemento acessorio-${id}" src="${img}" alt="">` : "";
}
function personagemAtual() {
  const pf = perfil();
  return PERSONAGENS[pf.personagem] ?? PERSONAGENS.feliz;
}
function perfil() {
  estado.perfil ??= { nickname: "", personagem: "feliz",
    cor: estado.avatar?.cor ?? "#b81f2d",
    acessorio: ACESSORIOS[estado.avatar?.acessorio] ? estado.avatar.acessorio : "", foto: "" };
  if (!ACESSORIOS[estado.perfil.acessorio]) estado.perfil.acessorio = "";
  return estado.perfil;
}
const nickname = () => (perfil().nickname || "").trim();
/* Configurações: tema do site (automático/escuro/claro) e Doom (HUD + iluminação).
   Ficam no estado salvo (local e sincronizado) e aplicam na hora.
   "auto" segue o tema do aparelho e muda junto com ele. */
const midiaTemaClaro = window.matchMedia?.("(prefers-color-scheme: light)");
function configuracoes() {
  estado.configuracoes ??= {};
  const c = estado.configuracoes;
  if (!["auto", "branco", "preto"].includes(c.tema)) c.tema = "preto";
  if (c.doomHud !== "oculto") c.doomHud = "completo";
  c.doomBrilho = Math.min(140, Math.max(60, Number(c.doomBrilho) || 100));
  return c;
}
function aplicarConfiguracoes() {
  const c = configuracoes();
  const temaEfetivo = c.tema === "auto" ? (midiaTemaClaro?.matches ? "branco" : "preto") : c.tema;
  document.documentElement.dataset.tema = temaEfetivo;
  document.documentElement.dataset.temaEscolha = c.tema;
  document.documentElement.style.colorScheme = temaEfetivo === "branco" ? "light" : "dark";
  document.documentElement.dataset.doomHud = c.doomHud;
  document.documentElement.style.setProperty("--doom-brilho", String(c.doomBrilho / 100));
  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", temaEfetivo === "branco" ? "#f7f3ee" : "#000000");
  $("doom-overlay")?.classList.toggle("doom-sem-hud", c.doomHud === "oculto");
}
aplicarConfiguracoes();
midiaTemaClaro?.addEventListener?.("change", () => {
  if (configuracoes().tema === "auto") aplicarConfiguracoes();
});
// Rosto do personagem: foto enviada > personagem escolhido.
function rostoHtml(classe = "") {
  const pf = perfil();
  const acImg = acessorioImg(pf.acessorio);
  const img = pf.foto
    ? `<img class="${classe}" src="${escapar(pf.foto)}" alt="Foto de perfil">`
    : `<img class="${classe}" src="${personagemAtual().img}" alt="${personagemAtual().nome}">`;
  return `<span class="rosto-wrap">${img}${pf.foto ? "" : acessorioHtml()}</span>`;
}
function jogadorBadgeHtml() {
  const nome = nickname() || "Visitante do covil";
  return `${rostoHtml("jogador-foto")}<b>${escapar(nome)}</b>`;
}
// Conta: null = ainda verificando; depois {backend, contasAtivas, logado, email}
let conta = null;
let contaMensagem = "";
let modoConta = "entrar"; // "entrar" | "cadastrar"

function vazio(mensagem) {
  return `<div class="vazio"><img src="assets/caras/dormindo.png?v=20261212ai" alt="Caco dormindo">
    <p>${mensagem}</p></div>`;
}

/* ---------- progresso ---------- */
function progresso(lista) {
  const feitos = lista.filter((t) => estado.topicos[t.id]?.feito).length;
  return { feitos, total: lista.length,
    pct: lista.length ? Math.round((feitos / lista.length) * 100) : 0 };
}

// Cada área é uma fase com clima próprio (paleta de ambiente do Doom clássico).
const temaArea = (area) => "tema-" + ([...String(area)].reduce((a,c)=>a+c.charCodeAt(0),0) % 6);
function areasConcluidas() {
  return BLOCOS.flatMap((b) => areasDoBloco(b.id))
    .filter((g) => g.itens.length && g.itens.every((t) => estado.topicos[t.id]?.feito));
}
function renderHud() {
  if (!topicos.length) return;
  const stats = estatisticas(topicos, estado, DESAFIOS, mapaExercicios);
  if ($("topo-dias")) $("topo-dias").textContent = stats.ofensiva + (stats.ofensiva === 1 ? " dia" : " dias");
  if ($("topo-xp")) $("topo-xp").textContent = stats.xp.toLocaleString("pt-BR") + " XP";
  if ($("topo-nickname")) $("topo-nickname").textContent = nickname() || "DevCovil";
}
function renderProgresso() {
  const g = progresso(topicos);
  $("progresso-geral").innerHTML =
    `${g.feitos}/${g.total} tópicos · ${g.pct}%<div class="barra"><i style="width:${g.pct}%"></i></div>`;
  const jornadas = {
    base: ["Base", "Lógica e fundamentos da programação."],
    faculdade: ["Faculdade", "O que cai na Unifan, período a período."],
    tce: ["Concurso TCE-GO", "O edital, direto ao ponto."],
  };
  $("blocos").innerHTML = BLOCOS.map((b) => {
    const p = progresso(topicos.filter((t) => t.bloco === b.id));
    const [nome, desc] = jornadas[b.id] ?? [b.nome, ""];
    const caraBloco = { base: "pensando", faculdade: "acessorios", tce: "comemorando" }[b.id] ?? "feliz";
    return `<button class="bloco jornada ${b.id === blocoAtivo ? "ativo" : ""}" data-bloco="${b.id}" aria-pressed="${b.id === blocoAtivo}">
      <img class="cara-bloco" src="assets/caras/${caraBloco}.png?v=20261212ai" alt="">
      <b>${nome}</b><small>${desc}</small>
      <span class="jornada-rodape"><span class="barra"><i style="width:${p.pct}%"></i></span><em>${p.pct}%</em><span aria-hidden="true">→</span></span>
      <small class="jornada-contagem">${p.pct}% concluído · ${p.feitos}/${p.total} aulas</small></button>`;
  }).join("");
  document.querySelectorAll("#blocos .bloco").forEach((el) =>
    el.addEventListener("click", () => {
      blocoAtivo = el.dataset.bloco;
      renderTudo();
    }));
  renderContinuar();
  renderHud();
}

/* ---------- continuar estudando + mapa em trilha ---------- */
function proximoTopico() {
  return topicos.find((t) => t.bloco === blocoAtivo && !estado.topicos[t.id]?.feito)
    ?? topicos.find((t) => !estado.topicos[t.id]?.feito) ?? null;
}

function irParaTopico(id) { abrirTopico(id); }

function renderContinuar() {
  const proximo = proximoTopico();
  $("continuar").innerHTML = proximo
    ? `<button class="primario btn-hero" id="btn-continuar">Continuar estudando →</button>
       <p class="hero-proxima">Próxima: <b>${escapar(proximo.titulo)}</b> · ${escapar(proximo.area)}</p>`
    : `<p class="meta continuar-fim">Trilha concluída. Agora é revisar e praticar.</p>`;
  $("btn-continuar")?.addEventListener("click", () => abrirTopico(proximo.id));
}

function mapaTrilhaHtml() {
  return BLOCOS.map((b) => {
    const lista = topicos.filter((t) => t.bloco === b.id);
    const feitos = lista.filter((t) => estado.topicos[t.id]?.feito).length;
    const proximo = lista.find((t) => !estado.topicos[t.id]?.feito);
    const fase = !proximo ? "bloco concluído"
      : `fase ${lista.indexOf(proximo) + 1} de ${lista.length}: ${proximo.titulo}`;
    return `<div class="mapa-bloco">
      <b>${b.nome}</b> <small>${feitos}/${lista.length} · ${escapar(fase)}</small>
      <div class="trilha">${lista.map((t, i) => {
        const feito = estado.topicos[t.id]?.feito;
        const classe = feito ? "feito" : t === proximo ? "proximo" : "";
        return `<button class="no ${classe}" data-no="${t.id}" title="${escapar(t.titulo)}" aria-label="${escapar(t.titulo)}">${feito ? "✓" : i + 1}</button>`;
      }).join("")}</div></div>`;
  }).join("");
}


/* ---------- Doom shareware direto (recompensa) ---------- */
function recompensaHtml() {
  return `<section class="recompensa-jogos" aria-label="Recompensa: jogos">
    <h3>Recompensa</h3>
    <p class="meta">Estudou, descansou: o Doom de verdade fica aqui no fim, sem poluir o começo.</p>
    <p class="jogando-como">Jogando como <span class="jogador-badge" data-jogador-badge>${jogadorBadgeHtml()}</span></p>
    <div class="jogos-linha">
      <button class="btn-jogo" data-doom>▶ Jogar Doom</button>
    </div>
  </section>`;
}
function ligarRecompensa(raiz = document) {
  raiz.querySelectorAll("[data-doom]").forEach((b) =>
    b.addEventListener("click", abrirDoom));
}

let doomProps = null;
let doomCarregando = null;
let doomIniciando = null;
function carregarJsDos() {
  if (window.Dos) return Promise.resolve();
  if (doomCarregando) return doomCarregando;
  doomCarregando = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://v8.js-dos.com/latest/js-dos.css";
    document.head.appendChild(css);
    const script = document.createElement("script");
    script.src = "https://v8.js-dos.com/latest/js-dos.js";
    script.onload = () => resolve();
    script.onerror = () => { doomCarregando = null; reject(new Error("js-dos não carregou")); };
    document.head.appendChild(script);
  });
  return doomCarregando;
}
function pedirTelaCheia(el) {
  const pedir = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!pedir) return Promise.reject(new Error("sem fullscreen"));
  try { return Promise.resolve(pedir.call(el)); } catch (e) { return Promise.reject(e); }
}
const doomMobile = () =>
  window.matchMedia?.("(pointer: coarse)").matches || window.innerWidth <= 760;
function travarPaisagemDoom() {
  if (!doomMobile()) return;
  try {
    const trava = window.screen?.orientation?.lock?.("landscape");
    trava?.catch?.(() => {});
  } catch {}
}
function abrirDoom() {
  aplicarConfiguracoes();
  const overlay = $("doom-overlay");
  overlay.hidden = false;
  overlay.classList.remove("doom-pronto");
  document.body.classList.add("doom-aberto");
  if (doomMobile()) {
    // No celular e so Doom desde o primeiro instante: a camada cobre a
    // viewport inteira mesmo onde o fullscreen nativo nao existe (iPhone).
    overlay.classList.add("doom-mobile", "tela-cheia-falsa");
  }
  // Tela cheia DIRETO no clique; se o overlay recusar, tenta a pagina toda
  // (o overlay fixo cobre a tela do mesmo jeito).
  pedirTelaCheia(overlay)
    .then(travarPaisagemDoom)
    .catch(() => pedirTelaCheia(document.documentElement)
      .then(travarPaisagemDoom)
      .catch(() => telaCheiaFalsa(overlay)));
  iniciarDoom();
}
async function iniciarDoom() {
  const status = $("doom-status");
  if (doomProps) {
    $("doom-overlay").classList.add("doom-pronto");
    status.textContent = doomMobile()
      ? "Doom rodando. Joystick esquerdo move, dedo direito gira, ATIRAR atira."
      : "Doom rodando. Bom jogo, Slayer. F1 abre o menu do Doom; Esc só sai da tela cheia.";
    return;
  }
  if (doomIniciando) return doomIniciando; // clique duplo nao cria dois players/canvas
  doomIniciando = (async () => {
  status.textContent = "Carregando o Doom… (primeira vez baixa o emulador, uns segundos)";
  try {
    await carregarJsDos();
    // Espera o layout/tela cheia assentar: iniciar com o player ainda
    // redimensionando faz o canvas nascer com tamanho 0 (tela preta).
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await new Promise((r) => setTimeout(r, 250));
    $("doom-player").innerHTML = ""; // nunca dois canvas empilhados (HUD duplicado)
    doomProps = window.Dos($("doom-player"), {
      url: "assets/doom-shareware.jsdos",
      autoStart: true,
      theme: "dark",
      backend: "dosbox",
      pathPrefix: "https://v8.js-dos.com/latest/emulators/",
      offscreenCanvas: false,
      kiosk: true,
      mouseCapture: false,
      onEvent: (evento) => {
        if (evento === "ci-ready") {
          $("doom-overlay").classList.add("doom-pronto");
          for (const [nome, fontes] of doomTeclasAtivas)
            if (fontes.size) despacharTeclaDoom(nome, "keydown");
          status.textContent = doomMobile()
            ? "Doom rodando. Joystick esquerdo move, dedo direito gira, ATIRAR atira."
            : "Doom rodando. Bom jogo, Slayer. F1 abre o menu do Doom; Esc só sai da tela cheia; Sair fecha o jogo.";
          $("doom-player").querySelector("canvas")?.focus?.();
        }
      },
    });
  } catch {
    status.textContent = "Não consegui carregar o emulador agora (rede?). Fecha e tenta de novo.";
    doomProps = null; $("doom-player").innerHTML = "";
  } finally { doomIniciando = null; }
  })();
  return doomIniciando;
}
async function fecharDoom() {
  soltarTeclasDoomTouch();
  sairTelaCheia();
  try { window.screen?.orientation?.unlock?.(); } catch {}
  if (document.pointerLockElement) document.exitPointerLock?.();
  document.body.classList.remove("doom-aberto");
  $("doom-overlay").classList.remove("doom-mobile", "doom-pronto");
  $("doom-overlay").hidden = true;
  if (doomIniciando) { try { await doomIniciando; } catch {} }
  if (doomProps) {
    // stop() pendurado nao pode travar o fechamento: no maximo 1,5s.
    try { await Promise.race([doomProps.stop(),
      new Promise((r) => setTimeout(r, 1500))]); } catch {}
    doomProps = null;
  }
  $("doom-player").innerHTML = "";
}
/* Depois do Esc (saiu da tela cheia): o Doom CONTINUA rodando na janela.
   Sem isto o canvas voltava com tamanho de fullscreen e sem foco, e o
   jogo parecia travado (tecla nenhuma chegava nele). */
function recuperarDoomAposTelaCheia() {
  const overlay = $("doom-overlay");
  if (!overlay || overlay.hidden) return;
  if (doomMobile()) {
    // Sair do fullscreen nativo no celular NAO encolhe o jogo: continua
    // so Doom cobrindo a tela, com joystick/giro/tiro por cima.
    overlay.classList.add("doom-mobile", "tela-cheia-falsa");
  } else {
    overlay.classList.remove("tela-cheia-falsa");
  }
  const recuperar = () => {
    window.dispatchEvent(new Event("resize"));
    const canvas = $("doom-player").querySelector("canvas");
    if (canvas) { canvas.tabIndex = -1; canvas.focus?.({ preventScroll: true }); }
    if (doomProps) $("doom-status").textContent = doomMobile()
      ? "Doom rodando. Joystick esquerdo move, dedo direito gira, ATIRAR atira."
      : "Saiu da tela cheia e o Doom continua rodando aqui. Clica no jogo pra jogar, Tela cheia pra voltar, Sair pra fechar. F1 abre o menu do Doom.";
  };
  requestAnimationFrame(() => requestAnimationFrame(recuperar));
  setTimeout(recuperar, 350);
}
$("doom-fechar")?.addEventListener("click", fecharDoom);
/* Teclas do Doom: Esc NAO vai pro jogo (ele so sai da tela cheia, pelo
   navegador ou daqui); quem abre o menu do Doom e o F1, mapeado pra um
   Esc sintetico entregue ao emulador. Captura no window, antes do js-dos. */
let doomEscSintetico = false;
function enviarEscAoDoom(tipo) {
  const alvo = $("doom-player").querySelector("canvas") || $("doom-player");
  const ev = new KeyboardEvent(tipo, {
    key: "Escape", code: "Escape", bubbles: true, cancelable: true,
  });
  Object.defineProperty(ev, "keyCode", { get: () => 27 });
  Object.defineProperty(ev, "which", { get: () => 27 });
  doomEscSintetico = true;
  try { alvo.dispatchEvent(ev); } finally { doomEscSintetico = false; }
}
/* Controles do Doom no celular: joystick esquerdo anda/desliza, dedo
   direito arrastando gira a tela e ATIRAR/USAR sao botoes de verdade.
   Tudo vira tecla pressionada/solta entregue ao canvas do emulador. */
const TECLAS_DOOM_TOUCH = {
  frente: { key: "ArrowUp", code: "ArrowUp", keyCode: 38 },
  tras: { key: "ArrowDown", code: "ArrowDown", keyCode: 40 },
  deslizaEsquerda: { key: ",", code: "Comma", keyCode: 188 },
  deslizaDireita: { key: ".", code: "Period", keyCode: 190 },
  viraEsquerda: { key: "ArrowLeft", code: "ArrowLeft", keyCode: 37 },
  viraDireita: { key: "ArrowRight", code: "ArrowRight", keyCode: 39 },
  atirar: { key: "Control", code: "ControlLeft", keyCode: 17 },
  usar: { key: " ", code: "Space", keyCode: 32 },
};
const doomTeclasAtivas = new Map(); // tecla -> fontes que a seguram
const doomPulsosGiro = new Map();
function despacharTeclaDoom(nome, tipo) {
  const def = TECLAS_DOOM_TOUCH[nome];
  const alvo = $("doom-player")?.querySelector("canvas") || $("doom-player");
  if (!def || !alvo) return;
  const ev = new KeyboardEvent(tipo, {
    key: def.key, code: def.code, bubbles: true, cancelable: true,
    ctrlKey: nome === "atirar" && tipo === "keydown",
  });
  Object.defineProperty(ev, "keyCode", { get: () => def.keyCode });
  Object.defineProperty(ev, "which", { get: () => def.keyCode });
  alvo.dispatchEvent(ev);
}
function definirTeclaDoom(nome, pressionada, fonte) {
  let fontes = doomTeclasAtivas.get(nome);
  if (!fontes) { fontes = new Set(); doomTeclasAtivas.set(nome, fontes); }
  const estava = fontes.size > 0;
  if (pressionada) fontes.add(fonte); else fontes.delete(fonte);
  if (!estava && fontes.size) despacharTeclaDoom(nome, "keydown");
  if (estava && !fontes.size) despacharTeclaDoom(nome, "keyup");
}
function pulsarGiroDoom(nome) {
  const oposta = nome === "viraDireita" ? "viraEsquerda" : "viraDireita";
  clearTimeout(doomPulsosGiro.get(oposta));
  definirTeclaDoom(oposta, false, "olhar");
  definirTeclaDoom(nome, true, "olhar");
  clearTimeout(doomPulsosGiro.get(nome));
  doomPulsosGiro.set(nome, setTimeout(() =>
    definirTeclaDoom(nome, false, "olhar"), 70));
}
let doomJoyPonteiro = null;
const doomJoyTeclas = new Set();
function atualizarJoystickDoom(e) {
  const joy = $("doom-joystick");
  const bolinha = $("doom-joy-bolinha");
  if (!joy || !bolinha) return;
  const r = joy.getBoundingClientRect();
  let dx = e.clientX - (r.left + r.width / 2);
  let dy = e.clientY - (r.top + r.height / 2);
  const maximo = Math.min(r.width, r.height) * 0.34;
  const distancia = Math.hypot(dx, dy);
  if (distancia > maximo) { dx = dx / distancia * maximo; dy = dy / distancia * maximo; }
  bolinha.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  const nx = dx / maximo, ny = dy / maximo, limiar = 0.32;
  const desejadas = new Set();
  if (ny < -limiar) desejadas.add("frente");
  if (ny > limiar) desejadas.add("tras");
  if (nx < -limiar) desejadas.add("deslizaEsquerda");
  if (nx > limiar) desejadas.add("deslizaDireita");
  for (const nome of doomJoyTeclas)
    if (!desejadas.has(nome)) definirTeclaDoom(nome, false, "joystick");
  for (const nome of desejadas)
    if (!doomJoyTeclas.has(nome)) definirTeclaDoom(nome, true, "joystick");
  doomJoyTeclas.clear();
  desejadas.forEach((nome) => doomJoyTeclas.add(nome));
}
function soltarJoystickDoom() {
  doomJoyPonteiro = null;
  for (const nome of doomJoyTeclas) definirTeclaDoom(nome, false, "joystick");
  doomJoyTeclas.clear();
  const bolinha = $("doom-joy-bolinha");
  if (bolinha) bolinha.style.transform = "translate(-50%, -50%)";
}
let doomOlharPonteiro = null;
let doomOlharX = 0;
let doomOlharAcumulado = 0;
function soltarTeclasDoomTouch() {
  for (const timer of doomPulsosGiro.values()) clearTimeout(timer);
  doomPulsosGiro.clear();
  soltarJoystickDoom();
  doomOlharPonteiro = null;
  doomOlharAcumulado = 0;
  for (const [nome, fontes] of doomTeclasAtivas)
    if (fontes.size) { fontes.clear(); despacharTeclaDoom(nome, "keyup"); }
  document.querySelectorAll(".doom-touch-btn.pressionado")
    .forEach((b) => b.classList.remove("pressionado"));
}
function ligarControlesDoomTouch() {
  const joy = $("doom-joystick");
  const olhar = $("doom-olhar");
  if (!joy || !olhar || joy.dataset.ligado) return;
  joy.dataset.ligado = "1";
  joy.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation();
    doomJoyPonteiro = e.pointerId;
    joy.setPointerCapture?.(e.pointerId);
    atualizarJoystickDoom(e);
  });
  joy.addEventListener("pointermove", (e) => {
    if (e.pointerId !== doomJoyPonteiro) return;
    e.preventDefault(); atualizarJoystickDoom(e);
  });
  for (const ev of ["pointerup", "pointercancel"])
    joy.addEventListener(ev, (e) => {
      if (e.pointerId === doomJoyPonteiro) soltarJoystickDoom();
    });

  olhar.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation();
    doomOlharPonteiro = e.pointerId;
    doomOlharX = e.clientX;
    doomOlharAcumulado = 0;
    olhar.setPointerCapture?.(e.pointerId);
  });
  olhar.addEventListener("pointermove", (e) => {
    if (e.pointerId !== doomOlharPonteiro) return;
    e.preventDefault();
    doomOlharAcumulado += e.clientX - doomOlharX;
    doomOlharX = e.clientX;
    while (Math.abs(doomOlharAcumulado) >= 14) {
      const direcao = Math.sign(doomOlharAcumulado);
      pulsarGiroDoom(direcao > 0 ? "viraDireita" : "viraEsquerda");
      doomOlharAcumulado -= direcao * 14;
    }
  });
  for (const ev of ["pointerup", "pointercancel"])
    olhar.addEventListener(ev, (e) => {
      if (e.pointerId !== doomOlharPonteiro) return;
      doomOlharPonteiro = null;
      doomOlharAcumulado = 0;
    });

  const ligarBotao = (id, nome) => {
    const btn = $(id);
    if (!btn) return;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault(); e.stopPropagation();
      btn.setPointerCapture?.(e.pointerId);
      btn.classList.add("pressionado");
      definirTeclaDoom(nome, true, id);
    });
    const soltar = (e) => {
      e.preventDefault();
      btn.classList.remove("pressionado");
      definirTeclaDoom(nome, false, id);
    };
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
      btn.addEventListener(ev, soltar);
  };
  ligarBotao("doom-atirar", "atirar");
  ligarBotao("doom-usar", "usar");

  const menu = $("doom-menu-mobile");
  menu?.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation();
    menu.classList.add("pressionado");
    enviarEscAoDoom("keydown");
  });
  for (const ev of ["pointerup", "pointercancel"])
    menu?.addEventListener(ev, () => {
      menu.classList.remove("pressionado");
      enviarEscAoDoom("keyup");
    });
  $("doom-sair-mobile")?.addEventListener("click", (e) => {
    e.preventDefault(); e.stopPropagation();
    fecharDoom();
  });
  $("doom-touch")?.addEventListener("contextmenu", (e) => e.preventDefault());
}
ligarControlesDoomTouch();
window.addEventListener("blur", soltarTeclasDoomTouch);

function teclasDoom(e) {
  if (doomEscSintetico || $("doom-overlay").hidden) return;
  if (e.key === "Escape" || e.code === "Escape") {
    // Engole o Esc: nunca chega ao emulador (nada de menu do Doom).
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    // Fullscreen NATIVO: quem sai e o navegador (Esc reservado). Chamar
    // exitFullscreen aqui disputava com ele e o player voltava travado
    // (sem foco e com o tamanho velho) — a recuperacao fica no
    // fullscreenchange. So a tela cheia falsa (mobile) sai daqui.
    if (e.type === "keydown" && document.querySelector(".jogo-overlay.tela-cheia-falsa")) {
      sairTelaCheia();
      recuperarDoomAposTelaCheia();
    }
  } else if (e.key === "F1" || e.code === "F1") {
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if (e.type === "keydown" && !e.repeat) enviarEscAoDoom("keydown");
    else if (e.type === "keyup") enviarEscAoDoom("keyup");
  }
}
window.addEventListener("keydown", teclasDoom, true);
window.addEventListener("keyup", teclasDoom, true);

/* Tela cheia dos jogos: botão entra, Esc do navegador sai */
function sairTelaCheia() {
  document.querySelectorAll(".jogo-overlay.tela-cheia-falsa").forEach((el) => el.classList.remove("tela-cheia-falsa"));
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else if (document.webkitFullscreenElement) document.webkitExitFullscreen?.();
}
function telaCheiaFalsa(el) { el?.classList.add("tela-cheia-falsa"); }
function entrarTelaCheia(el) {
  if (!el || document.fullscreenElement === el) return;
  const pedir = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!pedir) { telaCheiaFalsa(el); return; } // iPhone/Safari: overlay 100dvh cobre a tela
  pedirTelaCheia(el).catch(() => pedirTelaCheia(document.documentElement).catch(() => telaCheiaFalsa(el)));
}
async function alternarTelaCheia(id) {
  const el = $(id);
  if (!el) return;
  if (el.classList.contains("tela-cheia-falsa") || document.fullscreenElement || document.webkitFullscreenElement) sairTelaCheia();
  else entrarTelaCheia(el);
}
document.querySelectorAll("[data-tela-cheia]").forEach((b) =>
  b.addEventListener("click", () => alternarTelaCheia(b.dataset.telaCheia)));
function aoMudarTelaCheia() {
  document.querySelectorAll("[data-tela-cheia]").forEach((b) => {
    const ativo = document.fullscreenElement?.id === b.dataset.telaCheia || $(b.dataset.telaCheia)?.classList.contains("tela-cheia-falsa");
    b.textContent = ativo ? "Sair da tela cheia (Esc)" : "⛶ Tela cheia";
    b.setAttribute("aria-pressed", String(Boolean(ativo)));
  });
  // Esc saiu do fullscreen com o Doom aberto: destrava foco e tamanho.
  if (!document.fullscreenElement && !document.webkitFullscreenElement)
    recuperarDoomAposTelaCheia();
}
document.addEventListener("fullscreenchange", aoMudarTelaCheia);
document.addEventListener("webkitfullscreenchange", aoMudarTelaCheia);
// Clicar no jogo devolve o teclado pra ele (sem isso, parecia travado).
$("doom-player")?.addEventListener("pointerdown", () => {
  const canvas = $("doom-player").querySelector("canvas");
  if (canvas) { canvas.tabIndex = -1; canvas.focus?.({ preventScroll: true }); }
});

/* ---------- lobby de áreas -> página da área -> página da aula ---------- */
function cartaoLink(rotulo, celula) {
  if (!celula?.link || !/^https:\/\//i.test(celula.link)) return "";
  return `<a class="cartao-link" href="${escapar(celula.link)}" target="_blank" rel="noopener noreferrer"><small>${rotulo}</small><span>${escapar(celula.texto)}</span></a>`;
}
// Rótulo pelo que o link É, não pela coluna da planilha: edital não é
// vídeo-aula, documentação não é vídeo, e link repetido aparece uma vez.
function rotuloRecurso(celula, rotuloColuna) {
  const link = celula?.link ?? "";
  const texto = celula?.texto ?? "";
  if (/youtube\.com|youtu\.be/i.test(link)) return "Vídeo-aula";
  if (/edital/i.test(texto) || /concursosfcc\.com\.br/i.test(link)) return "Edital oficial";
  if (/docs\.|developer\.mozilla|kubernetes\.io|modelcontextprotocol|gov\.br|planalto/i.test(link))
    return "Documentação / fonte oficial";
  if (/cursa\.|kultivi|descomplica/i.test(link)) return "Curso gratuito (pode pedir cadastro)";
  return rotuloColuna;
}
function recursosHtml(t) {
  const vistos = new Set();
  const cartoes = [];
  for (const [rotulo, celula] of [["Vídeo-aula", t.video],
      ["Livro / material", t.material], ["Documentação", t.doc]]) {
    if (!celula?.link || vistos.has(celula.link)) continue;
    vistos.add(celula.link);
    cartoes.push(cartaoLink(rotuloRecurso(celula, rotulo), celula));
  }
  return cartoes.join("") || `<p class="meta">Sem recurso indicado nesta aula.</p>`;
}

// Áreas do bloco na ordem em que aparecem na trilha (ordem de aprendizado).
function areasDoBloco(bloco) {
  // Áreas na ordem em que aparecem na trilha original; dentro da área,
  // aulas pela coluna Ordem. (Ordenar tudo por "ordem" misturava as
  // áreas, porque a ordem recomeça em cada uma.)
  const grupos = [];
  for (const t of topicos.filter((x) => x.bloco === bloco)) {
    let grupo = grupos.find((g) => g.area === t.area);
    if (!grupo) { grupo = { bloco, area: t.area, itens: [] }; grupos.push(grupo); }
    grupo.itens.push(t);
  }
  for (const grupo of grupos) grupo.itens.sort((a, b) => a.ordem - b.ordem);
  return grupos;
}

// Lobby: só as opções de área, compactas, com o progresso de cada uma.
function renderLobby() {
  const grupos = areasDoBloco(blocoAtivo);
  if (!grupos.length) {
    $("lista-areas").innerHTML = vazio("Nada por aqui ainda. Volta pro covil daqui a pouco.");
    return;
  }
  const bonus = areasConcluidas().length;
  $("lista-areas").innerHTML = (bonus ? `<button class="fase-bonus" id="btn-fase-bonus">TREINO TEMÁTICO DESBLOQUEADO — ${bonus} área(s) concluída(s). Jogar mini-fase do assunto</button>` : "")
    + `<div class="lista-areas">${grupos.map((grupo, i) => {
    const p = progresso(grupo.itens);
    const proxima = grupo.itens.find((t) => !estado.topicos[t.id]?.feito);
    return `<button class="cartao-area ${temaArea(grupo.area)}" style="--i:${i}" data-area="${escapar(grupo.area)}" data-bloco="${grupo.bloco}">
      <span class="no ${p.feitos === p.total ? "feito" : ""}">${p.feitos === p.total ? "✓" : i + 1}</span>
      <img class="cara-area" src="assets/caras/${["pensando","feliz","acessorios","comemorando","cansado","dormindo"][i % 6]}.png?v=20261212ai" alt="">
      <span class="linha-texto"><b>${escapar(grupo.area)}</b>
        <small>${p.feitos}/${p.total} aulas${proxima ? "" : " · concluída ✓"}</small>
        <span class="barra"><i style="width:${p.pct}%"></i></span></span>
      <span aria-hidden="true">›</span>
    </button>`;
  }).join("")}</div>` + recompensaHtml();
  document.querySelectorAll(".cartao-area").forEach((el) =>
    el.addEventListener("click", () => abrirArea(el.dataset.bloco, el.dataset.area)));
  $("btn-fase-bonus")?.addEventListener("click", () => abrirJogo(areasConcluidas()[0]?.area ?? ""));
  ligarRecompensa($("lista-areas"));
}

let rolagemLobby = 0;
let rolagemArea = 0;

// Cada aba mostra SÓ ela: mostrar uma seção esconde todas as outras.
const SECOES = ["perfil", "secao-topicos", "secao-area", "secao-topico", "secao-flashcards", "secao-pratica"];
function mostrarSecao(id) {
  for (const secao of SECOES) $(secao).hidden = secao !== id;
  if (id !== "perfil") $("btn-perfil")?.setAttribute("aria-expanded", "false");
  const tela = { "secao-area": "estudos", "secao-topico": "estudos",
    "secao-flashcards": "flashcards", "secao-pratica": "pratica" }[id];
  if (tela) document.body.dataset.tela = tela;
}

// Clicar numa área redireciona para a página só daquela área.
function abrirArea(bloco, area) {
  if (!areaAberta && !topicoAberto) rolagemLobby = window.scrollY;
  areaAberta = { bloco, area };
  topicoAberto = null;
  blocoAtivo = bloco;
  mostrarSecao("secao-area");
  const hash = `#area/${bloco}/${encodeURIComponent(area)}`;
  if (location.hash !== hash) history.pushState(null, "", hash);
  renderAreaAberta();
  window.scrollTo({ top: 0 });
}

function voltarParaLobby() {
  // Lobby = Início das referências (hero + jornadas); fases só em Estudos.
  document.body.dataset.tela = "inicio";
  const cabeca = $("estudos-cabeca"); if (cabeca) cabeca.hidden = true;
  document.querySelectorAll(".menu-item").forEach((b) =>
    b.classList.toggle("ativa", b.dataset.destino === "inicio"));
  areaAberta = null;
  topicoAberto = null;
  mostrarSecao("secao-topicos");
  if (location.hash) history.pushState(null, "", location.pathname + location.search);
  renderTudo();
  window.scrollTo({ top: rolagemLobby });
}

function renderAreaAberta() {
  if (!areaAberta) return;
  const grupo = areasDoBloco(areaAberta.bloco)
    .find((g) => g.area === areaAberta.area);
  if (!grupo) { voltarParaLobby(); return; }
  const p = progresso(grupo.itens);
  $("area-aberta").innerHTML = `<article class="pagina-area ${temaArea(grupo.area)}" data-bloco="${grupo.bloco}">
    <nav class="aula-nav">
      <button class="secundario" id="btn-voltar-lobby">← Voltar ao lobby</button>
    </nav>
    <p class="migalhas">Estudos › ${escapar(BLOCOS.find((b) => b.id === grupo.bloco).nome)} › ${escapar(grupo.area)}</p>
    <h2 class="area-titulo">${escapar(grupo.area)}</h2>
    <p class="meta">${p.feitos} de ${p.total} aulas concluídas · ${p.pct}%</p>
    <div class="barra barra-area"><i style="width:${p.pct}%"></i></div>
    ${p.feitos === p.total ? `<button class="fase-bonus" id="btn-fase-bonus-area">Área concluída! Treino temático desbloqueado — jogar mini-fase</button>` : ""}
    <div class="lista-aulas">
    ${grupo.itens.map((t, k) => {
      const s = estadoTopico(t.id);
      return `<button class="linha-topico ${s.feito ? "feito" : ""}" style="--i:${k}" data-id="${t.id}">
        <span class="no ${s.feito ? "feito" : ""}">${s.feito ? "✓" : t.ordem}</span>
        <span class="linha-texto"><b>${escapar(t.titulo)}</b>
          <small>${escapar(s.status)}</small></span>
        <span aria-hidden="true">›</span>
      </button>`;
    }).join("")}
    </div>
    ${p.feitos === p.total ? recompensaHtml() : ""}
    <nav class="aula-nav aula-fim">
      <button class="secundario" id="btn-voltar-lobby-fim">← Voltar ao lobby</button>
    </nav>
  </article>`;
  $("btn-fase-bonus-area")?.addEventListener("click", () => abrirJogo(grupo.area));
  ligarRecompensa($("area-aberta"));
  $("btn-voltar-lobby").addEventListener("click", voltarParaLobby);
  $("btn-voltar-lobby-fim").addEventListener("click", voltarParaLobby);
  document.querySelectorAll("#area-aberta .linha-topico").forEach((el) =>
    el.addEventListener("click", () => abrirTopico(el.dataset.id)));
}

/* ---------- tela do tópico: material + atividade dentro do app ---------- */
let exerciciosPromise = null;
function garantirExercicios() {
  exerciciosPromise ??= carregarExercicios().then((mapa) => {
    mapaExercicios = mapa;
    if (topicoAberto) renderTopicoAberto();
    else if (areaAberta) renderAreaAberta();
    return mapa;
  });
  return exerciciosPromise;
}

function abrirTopico(id) {
  const destino = topicos.find((t) => t.id === id) ?? null;
  if (!destino) return;
  if (!topicoAberto && areaAberta) rolagemArea = window.scrollY;
  if (!topicoAberto && !areaAberta) rolagemLobby = window.scrollY;
  topicoAberto = destino;
  areaAberta = { bloco: destino.bloco, area: destino.area };
  blocoAtivo = destino.bloco;
  mostrarSecao("secao-topico");
  if (location.hash !== `#aula/${id}`) history.pushState(null, "", `#aula/${id}`);
  renderTopicoAberto();
  garantirExercicios();
  window.scrollTo({ top: 0 });
}

// Da aula volta pra página da área (ou pro lobby, pelo outro botão).
function voltarParaArea() {
  if (!areaAberta) { voltarParaLobby(); return; }
  const { bloco, area } = areaAberta;
  topicoAberto = null;
  mostrarSecao("secao-area");
  const hash = `#area/${bloco}/${encodeURIComponent(area)}`;
  if (location.hash !== hash) history.pushState(null, "", hash);
  renderAreaAberta();
  window.scrollTo({ top: rolagemArea });
}

// Próxima aula na ordem ORIGINAL da trilha (a ordem em que os tópicos
// vêm dos dados: área por área, aula por aula). A coluna "ordem"
// recomeça em cada área, então ordenar por ela misturava tudo:
// depois de Pensamento computacional vinha Array, não Variáveis.
function proximaAula(t) {
  const i = topicos.findIndex((x) => x.id === t.id);
  return i >= 0 ? (topicos[i + 1] ?? null) : null;
}

function renderTopicoAberto() {
  const t = topicoAberto;
  const s = estadoTopico(t.id);
  s.atividade ??= {};
  const exercicios = exerciciosDoTopico(t, mapaExercicios);
  const questoes = gerarAtividade(t, exercicios, DESAFIOS, topicos);
  const notas = questoes.map((q) => s.atividade[q.indice]?.nota);
  const avaliacao = avaliarNivel(notas, s.confianca, questoes.length);
  const respondidas = notas.filter((n) => n != null).length;
  const progressoAula = s.feito ? 100
    : questoes.length ? Math.round((respondidas / questoes.length) * 100) : 0;
  const proxima = proximaAula(t);
  // Página da aula: título em cima, conteúdo em coluna organizada —
  // vídeo-aula, livro/material, atividade, confiança/notas.
  $("topico-aberto").innerHTML = `<article class="topico tela-topico">
    <nav class="aula-nav">
      <button class="secundario" id="btn-voltar-area">← ${escapar(t.area)}</button>
      <button class="secundario" id="btn-voltar-lobby-aula">Lobby</button>
      ${proxima ? `<button class="secundario" id="btn-proxima-aula-topo">Próxima aula →</button>` : ""}
    </nav>
    <p class="migalhas">Estudos › ${escapar(BLOCOS.find((b) => b.id === t.bloco).nome)} › ${escapar(t.area)}</p>
    <div class="aula-cabeca"><div><h2>${escapar(t.titulo)}</h2>
    <p class="subtitulo-tela">Entenda o conceito e pratique aqui dentro do covil.</p>
    <span class="chip">${escapar(t.nivel)}</span><span class="chip">prioridade ${escapar(t.prioridade)}</span></div></div>
    <div class="aula-progresso"><span>Progresso da aula · ${notas.filter((n) => n != null).length}/${questoes.length} questões respondidas</span>
      <div class="barra"><i style="width:${progressoAula}%"></i></div>
      <b>${progressoAula}%</b></div>
    <p class="aula-resumo">${escapar(t.estudar)}</p>${t.porque ? `<details class="porque"><summary>Por que esse recurso</summary><p>${escapar(t.porque)}</p></details>` : ""}

    <section class="secao-aula">
      <h3>Recursos</h3>
      <div class="links-grid">${recursosHtml(t)}</div>
    </section>

    <section class="secao-aula">
      <h3>Atividade</h3>
      <p class="meta">Responde aqui dentro do app, uma questão de cada vez. O Caco corrige na hora e, no fim, avalia seu nível neste tópico.</p>
      ${questoes.length ? questoes.map((q) => questaoHtml(q, s)).join("")
        : `<div class="carregando-caco"><img src="assets/caco.png?v=20261212ai" alt="Caco"><p>Carregando a atividade<span class="pontinhos"></span></p></div>`}
      <div id="avaliacao-caco">${avaliacao ? avaliacaoHtml(avaliacao, s) : ""}</div>
    </section>

    <section class="secao-aula">
      <h3>Confiança e notas</h3>
      <div class="controles">
        <label><input type="checkbox" class="feito" ${s.feito ? "checked" : ""}> Feito</label>
        <label>Status <select class="status">${["Não iniciado", "Estudando", "Concluído", "Revisar"]
          .map((op) => `<option ${op === s.status ? "selected" : ""}>${op}</option>`).join("")}</select></label>
        <label>Minha confiança <input type="range" class="confianca" min="0" max="10" value="${s.confianca}">
          <b class="conf-valor">${s.confianca}</b>/10</label>
      </div>
      <textarea class="notas" placeholder="Suas notas sobre este tópico…">${escapar(s.notas)}</textarea>
    </section>

    <nav class="aula-nav aula-fim">
      <button class="secundario" id="btn-voltar-fim">← Voltar para ${escapar(t.area)}</button>
      <button class="primario" id="btn-concluir-aula">${s.feito ? "Aula concluída ✓" : "Concluir aula"}</button>
      ${proxima ? `<button class="secundario" id="btn-proxima-aula">Próxima aula: ${escapar(proxima.titulo)} →</button>` : ""}
    </nav>
    <div id="aula-concluida"></div>
  </article>`;

  const el = $("topico-aberto");
  el.querySelector("#btn-voltar-area").addEventListener("click", voltarParaArea);
  el.querySelector("#btn-voltar-lobby-aula").addEventListener("click", voltarParaLobby);
  el.querySelector("#btn-voltar-fim").addEventListener("click", voltarParaArea);
  el.querySelector("#btn-proxima-aula-topo")?.addEventListener("click", () => abrirTopico(proxima.id));
  el.querySelector("#btn-proxima-palco")?.addEventListener("click", () => abrirTopico(proxima.id));
  el.querySelector("#btn-proxima-aula")?.addEventListener("click", () => abrirTopico(proxima.id));
  el.querySelector("#btn-concluir-aula").addEventListener("click", () => {
    const conclusao = podeConcluir(notas, questoes.length);
    if (!s.feito && questoes.length && !conclusao.ok) {
      tocarSom("erro");
      $("aula-concluida").innerHTML = `<div class="avaliacao-caco"><div>
        <b>Ainda não.</b><p>Pra concluir, ${conclusao.motivo}.</p>
        ${conclusao.faltam === 0 ? `<div class="controles"><button class="secundario" id="btn-refazer-atividade">Refazer a atividade do zero</button></div>
        <p class="meta">Refazer apaga as notas desta aula e libera uma nova primeira tentativa — depois de revisar o material.</p>` : ""}
        </div></div>`;
      $("btn-refazer-atividade")?.addEventListener("click", () => {
        s.atividade = {}; s.exercicios = {}; s.feito = false;
        if (s.status === "Concluído") s.status = "Estudando";
        salvar(); renderTopicoAberto(); renderProgresso();
      });
      $("aula-concluida").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    tocarSom("concluir");
    s.feito = true;
    s.status = "Concluído";
    registrarAtividade(); salvar(); renderProgresso();
    renderTopicoAberto();
    const caixa = $("aula-concluida");
    caixa.innerHTML = `<div class="avaliacao-caco">
      <img src="assets/caras/comemorando.png?v=20261212ai" alt="Caco comemorando">
      <div><b>Aula concluída.</b>
      <p>${proxima ? `Próxima da trilha: <b>${escapar(proxima.titulo)}</b> (${escapar(proxima.area)}).` : "Era a última da trilha. Agora é revisar e praticar."}</p>
      <div class="controles">
        <button class="secundario" id="btn-voltar-concluida">← Voltar para ${escapar(t.area)}</button>
        <button class="secundario" id="btn-lobby-concluida">Lobby</button>
        ${proxima ? `<button class="primario" id="btn-proxima-concluida">Ir pra próxima aula →</button>` : ""}
      </div></div></div>`;
    caixa.querySelector("#btn-voltar-concluida").addEventListener("click", voltarParaArea);
    caixa.querySelector("#btn-lobby-concluida").addEventListener("click", voltarParaLobby);
    caixa.querySelector("#btn-proxima-concluida")?.addEventListener("click", () => abrirTopico(proxima.id));
    caixa.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  el.querySelector(".feito").addEventListener("change", (e) => {
    const conclusaoFeito = podeConcluir(notas, questoes.length);
    if (e.target.checked && questoes.length && !conclusaoFeito.ok) {
      e.target.checked = false; tocarSom("erro");
      $("aula-concluida").innerHTML = `<p class="meta">Pra marcar feito, ${conclusaoFeito.motivo}.</p>`;
      return;
    }
    s.feito = e.target.checked;
    if (s.feito) tocarSom("concluir");
    s.status = s.feito ? "Concluído" : "Estudando";
    registrarAtividade(); salvar(); renderTopicoAberto(); renderProgresso();
  });
  el.querySelector(".status").addEventListener("change", (e) => {
    const conclusaoStatus = podeConcluir(notas, questoes.length);
    if (e.target.value === "Concluído" && questoes.length && !conclusaoStatus.ok) {
      tocarSom("erro"); renderTopicoAberto();
      $("aula-concluida").innerHTML = `<p class="meta">Pra concluir, ${conclusaoStatus.motivo}.</p>`;
      return;
    }
    s.status = e.target.value; s.feito = s.status === "Concluído";
    salvar(); renderTopicoAberto(); renderProgresso();
  });
  el.querySelector(".confianca").addEventListener("input", (e) => {
    let valor = Number(e.target.value);
    // Confiança manual com teto pelo desempenho: sem atividade boa, não
    // dá pra se declarar 10/10. Teto = sugerida do Caco + 2.
    if (avaliacao && valor > avaliacao.sugerida + 2) {
      valor = avaliacao.sugerida + 2;
      e.target.value = valor;
      $("aula-concluida").innerHTML = `<p class="meta">Confiança travada em ${valor}/10: seu desempenho na atividade sustenta ${avaliacao.sugerida}/10 (teto de +2). Melhora a média que o teto sobe.</p>`;
    }
    s.confianca = valor;
    el.querySelector(".conf-valor").textContent = s.confianca; salvar();
  });
  el.querySelector(".notas").addEventListener("input", (e) => { s.notas = e.target.value; salvar(); });
  questoes.forEach((q) => ligarQuestao(q, s));
  ligarAvaliacao(avaliacao, s);
}

function questaoHtml(q, s) {
  const reg = s.atividade[q.indice] ?? {};
  if (q.formato === "objetiva") {
    const letras = ["A", "B", "C", "D", "E"];
    return `<div class="questao questao-objetiva" data-questao="${q.indice}">
    <p><b>Questão ${q.indice + 1} · ${escapar(q.tipo)}</b></p>
    <p>${escapar(q.enunciado)}</p>
    <div class="alternativas" role="radiogroup" aria-label="Alternativas da questão ${q.indice + 1}">
      ${q.alternativas.map((alt, i) => `<label class="alternativa ${reg.nota != null && alt === q.correta ? "correta" : reg.nota != null && reg.resposta === alt ? "errada" : ""}">
        <input type="radio" name="alt-${q.indice}" value="${escapar(alt)}" ${(reg.respostaRevisao ?? reg.resposta) === alt ? "checked" : ""}>
        <b>${letras[i]})</b> ${escapar(alt)}</label>`).join("")}
    </div>
    <div class="controles">
      <button class="primario" data-corrigir>${reg.nota != null ? "Corrigir revisão (não muda a nota)" : "Corrigir"}</button>
      ${q.dica ? `<button class="secundario" data-dica>Ver dica</button>` : ""}
    </div>
    <div class="feedback">${reg.nota != null ? feedbackHtml(reg) : ""}</div>
  </div>`;
  }
  const codigo = q.formato === "codigo";
  const valor = (codigo ? reg.resposta : (reg.respostaRevisao ?? reg.resposta))
    ?? (codigo ? q.desafio.codigoInicial : "");
  return `<div class="questao" data-questao="${q.indice}">
    <p><b>Questão ${q.indice + 1} · ${escapar(q.tipo)}</b></p>
    <p>${escapar(q.enunciado)}</p>
    ${codigo ? (q.desafio.exigencias ?? []).map((e) => `<p class="meta">Exigência: ${escapar(e)}</p>`).join("") : ""}
    ${codigo && q.desafio.linguagem === "Java" ? `<p class="meta">Java não executa no navegador: code na mão, corrija e compare com o gabarito.</p>` : ""}
    <textarea class="${codigo ? "codigo" : "resposta"}" spellcheck="false"
      placeholder="${codigo ? "Seu código aqui…" : "Sua resposta, com suas palavras…"}">${escapar(valor)}</textarea>
    <div class="controles">
      <button class="primario" data-corrigir>${reg.nota != null && !codigo ? "Corrigir revisão (não muda a nota)" : "Corrigir"}</button>
      ${q.dica ? `<button class="secundario" data-dica>Ver dica</button>` : ""}
    </div>
    <div class="feedback">${reg.nota != null ? feedbackHtml(reg) : ""}</div>
  </div>`;
}

function feedbackHtml(reg) {
  return `<div class="teste ${reg.nota >= 55 ? "ok" : "erro"}">
    <b>${reg.nota}/100</b> <span class="meta">${reg.notaPrimeira != null && reg.nota !== reg.notaPrimeira && reg.notaRevisao == null ? `(1ª tentativa: ${reg.notaPrimeira}/100 — código pode iterar até o teste passar)` : "(nota da 1ª tentativa, travada)"}</span>. ${escapar(reg.veredito ?? "")}
    ${reg.notaRevisao != null ? `<br>Revisão: <b>${reg.notaRevisao}/100</b> — ${escapar(reg.vereditoRevisao ?? "")} A nota que vale continua a da 1ª tentativa.` : ""}
    ${reg.faltando?.length ? `<br>Faltou citar: ${reg.faltando.map(escapar).join(", ")}.` : ""}
    ${reg.detalhe ? `<br>${escapar(reg.detalhe)}` : ""}
    <details><summary>Comparar com o gabarito</summary><p class="gabarito">${escapar(reg.gabarito ?? "")}</p></details>
  </div>`;
}

function ligarQuestao(q, s) {
  const caixa = document.querySelector(`[data-questao="${q.indice}"]`);
  if (!caixa) return;
  caixa.querySelector("[data-dica]")?.addEventListener("click", () => {
    caixa.querySelector(".feedback").innerHTML =
      `<div class="teste">Dica: ${escapar(q.dica)}</div>`;
  });
  caixa.querySelector("[data-corrigir]").addEventListener("click", async (e) => {
    if (q.formato === "objetiva") {
      const escolha = caixa.querySelector("input[type=radio]:checked")?.value;
      if (!escolha) {
        caixa.querySelector(".feedback").innerHTML =
          `<div class="teste erro">Escolhe uma alternativa primeiro.</div>`;
        return;
      }
      const regObj = (s.atividade[q.indice] ??= {});
      registrarTentativa(regObj, { ...corrigirObjetiva(q, escolha), gabarito: q.gabarito }, escolha);
      tocarSom(regObj.nota >= 55 ? "acerto" : "erro");
      s.exercicios[q.indice] = regObj.nota >= 55;
      registrarAtividade(); salvar(); renderTopicoAberto(); renderProgresso();
      document.querySelector(`[data-questao="${q.indice}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const resposta = caixa.querySelector("textarea").value;
    const reg = (s.atividade[q.indice] ??= {});
    if (q.formato === "codigo" && q.desafio.linguagem !== "Java") {
      e.target.disabled = true;
      caixa.querySelector(".feedback").innerHTML = "<p>Rodando testes…</p>";
      const resultados = q.desafio.linguagem === "Python"
        ? await rodarTestesPython(q.desafio, resposta)
        : rodarTestes(q.desafio, resposta);
      e.target.disabled = false;
      const passaram = resultados.filter((r) => r.ok).length;
      const notaCodigo = resultados.length ? Math.round((passaram / resultados.length) * 100) : 0;
      // Código não trava: iterar até o teste passar é o exercício.
      registrarTentativa(reg, {
        nota: notaCodigo,
        veredito: notaCodigo === 100 ? "Todos os testes passaram. Código fechado."
          : `${passaram} de ${resultados.length} testes passaram. Olha o primeiro que falhou e ajusta.`,
        detalhe: resultados.map((r, i) => `Teste ${i + 1}: ${r.ok ? "passou" : "falhou"} — ${r.detalhe}`).join(" · "),
        faltando: [], gabarito: q.desafio.gabarito,
      }, resposta, { travarPrimeira: false });
    } else {
      const correcao = corrigirResposta(q.exercicio, resposta);
      registrarTentativa(reg, { ...correcao, gabarito: q.gabarito, detalhe: "" }, resposta);
    }
    tocarSom(reg.nota >= 55 ? "acerto" : "erro");
    s.exercicios[q.indice] = reg.nota >= 55;
    registrarAtividade(); salvar();
    renderTopicoAberto();
    document.querySelector(`[data-questao="${q.indice}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function avaliacaoHtml(av, s) {
  return `<div class="avaliacao-caco">
    <img src="assets/caras/${av.media >= 55 ? "feliz" : "pensando"}.png?v=20261212ai" alt="Caco">
    <div><b>Avaliação do Caco</b>
    <p>${escapar(av.porque)}</p>
    <p class="meta">Sugestão: confiança ${av.sugerida}/10 · status ${escapar(av.statusSugerido)} · sua confiança atual: ${s.confianca}/10</p>
    <div class="controles">
      <button class="primario" id="btn-aceitar-avaliacao">Aceitar sugestão do Caco</button>
      <button class="secundario" id="btn-manter-confianca">Manter minha confiança</button>
    </div></div></div>`;
}

function ligarAvaliacao(av, s) {
  if (!av) return;
  $("btn-aceitar-avaliacao")?.addEventListener("click", () => {
    tocarSom("acerto");
    s.confianca = av.sugerida;
    // Atividade incompleta nunca conclui a aula, nem aceitando a sugestão.
    s.status = (!av.completo || av.media < NOTA_MINIMA_CONCLUSAO) && av.statusSugerido === "Concluído" ? "Estudando" : av.statusSugerido;
    s.feito = av.completo && av.media >= NOTA_MINIMA_CONCLUSAO && s.status === "Concluído";
    s.avaliacaoCaco = { media: av.media, sugerida: av.sugerida, aceita: true, quando: new Date().toISOString() };
    registrarAtividade(); salvar(); renderTopicoAberto(); renderProgresso();
  });
  $("btn-manter-confianca")?.addEventListener("click", () => {
    s.avaliacaoCaco = { media: av.media, sugerida: av.sugerida, aceita: false, quando: new Date().toISOString() };
    salvar();
    $("avaliacao-caco").innerHTML =
      `<p class="meta">Beleza, confiança mantida em ${s.confianca}/10. O Caco só sugere, quem decide é você.</p>`;
  });
}

/* ---------- flashcards ---------- */
function todosCards() {
  return [...gerarCards(topicos), ...estado.cardsProprios];
}

function renderFlashcards() {
  const cards = todosCards();
  $("baralhos").innerHTML = BLOCOS.map((b) => {
    const doBloco = cards.filter((c) => c.bloco === b.id);
    const liberados = cardsLiberados(doBloco, estado);
    const pendentes = filaDoDia(doBloco, estado);
    const novos = pendentes.filter((c) => !estado.flashcards[c.id]).length;
    const aprendendo = pendentes.filter((c) => estado.flashcards[c.id]?.intervalo === 0).length;
    const travados = doBloco.length - liberados.length;
    return `<button class="bloco ${b.id === baralhoAtivo ? "ativo" : ""}" data-bloco="${b.id}">
      <b>${b.nome}</b><small>${pendentes.length} hoje · ${novos} novos (máx. ${LIMITE_NOVOS_DIA}/dia) · ${aprendendo} aprendendo${travados ? ` · ${travados} travados até estudar a aula` : ""}</small></button>`;
  }).join("");
  document.querySelectorAll("#baralhos .bloco").forEach((el) =>
    el.addEventListener("click", () => {
      baralhoAtivo = el.dataset.bloco; cardAtual = null; renderFlashcards();
    }));
  if (!cardAtual) {
    fila = filaDoDia(cards.filter((c) => c.bloco === baralhoAtivo), estado);
    cardAtual = fila[0] ?? null; mostrarVerso = false;
  }
  renderMeusCards();
  if (!cardAtual) {
    const liberadosBloco = cardsLiberados(cards.filter((c) => c.bloco === baralhoAtivo), estado).length;
    $("revisao").innerHTML = vazio(liberadosBloco
      ? "Fila zerada por hoje. O Caco aprova, volta amanhã."
      : "Nenhum card liberado aqui ainda: estuda uma aula deste bloco que os cards dela destravam (máx. " + LIMITE_NOVOS_DIA + " novos por dia).");
    return;
  }
  const posicao = Math.max(1, fila.indexOf(cardAtual) + 1);
  $("revisao").innerHTML = `<div class="flash-palco"><span class="flash-seta" aria-hidden="true">‹</span><div class="card-flash">
      <div class="frente">${escapar(cardAtual.frente)}</div>
      ${mostrarVerso ? `<div class="verso">${escapar(cardAtual.verso)}</div>` : `<small>Clique para ver a resposta</small>`}
    </div><span class="flash-seta" aria-hidden="true">›</span></div>
    <p class="flash-contador">${posicao} / ${Math.max(fila.length, 1)}</p>
    ${mostrarVerso
      ? `<div class="avaliacoes">${[["errei", "Errei"], ["dificil", "Difícil"], ["bom", "Bom"], ["facil", "Fácil"]]
          .map(([v, r]) => `<button data-nota="${v}">${r}</button>`).join("")}</div>`
      : `<div class="flash-acoes"><button class="secundario" id="btn-verso">◉ Mostrar resposta</button><button class="secundario" id="btn-pular-card">⏭ Pular</button></div>`}`;
  $("btn-verso")?.addEventListener("click", () => { mostrarVerso = true; renderFlashcards(); });
  $("btn-pular-card")?.addEventListener("click", () => {
    if (fila.length > 1) { fila.push(fila.shift()); cardAtual = fila[0]; mostrarVerso = false; renderFlashcards(); }
  });
  document.querySelectorAll("[data-nota]").forEach((btn) =>
    btn.addEventListener("click", () => {
      tocarSom(btn.dataset.nota === "errei" ? "erro" : btn.dataset.nota === "dificil" ? "clique" : "acerto");
      avaliar(estado, cardAtual.id, btn.dataset.nota);
      registrarAtividade(); salvar(); cardAtual = null; renderFlashcards();
    }));
}

function renderMeusCards() {
  const meus = estado.cardsProprios;
  $("meus-cards").innerHTML = meus.length
    ? `<h3>Meus cards (${meus.length})</h3>` + meus.map((c) => `
      <article class="topico" data-card="${c.id}">
        <b>${escapar(c.frente)}</b>
        <p class="meta">${escapar(c.verso)}</p>
        <div class="controles">
          <button class="secundario" data-editar="${c.id}">Editar</button>
          <button class="secundario" data-excluir="${c.id}">Excluir</button>
        </div>
      </article>`).join("")
    : "";
  document.querySelectorAll("[data-excluir]").forEach((btn) =>
    btn.addEventListener("click", () => {
      estado.cardsProprios = estado.cardsProprios.filter((c) => c.id !== btn.dataset.excluir);
      delete estado.flashcards[btn.dataset.excluir];
      if (cardAtual?.id === btn.dataset.excluir) cardAtual = null;
      salvar(); renderFlashcards();
    }));
  document.querySelectorAll("[data-editar]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const card = estado.cardsProprios.find((c) => c.id === btn.dataset.editar);
      const artigo = btn.closest("article");
      if (!card || !artigo) return;
      artigo.innerHTML = `
        <label>Frente <input class="edit-frente" type="text" value="${escapar(card.frente)}"></label>
        <label>Verso <textarea class="edit-verso" rows="3">${escapar(card.verso)}</textarea></label>
        <div class="controles">
          <button class="primario" data-salvar-card>Salvar</button>
          <button class="secundario" data-cancelar-card>Cancelar</button>
        </div>`;
      artigo.querySelector("[data-salvar-card]").addEventListener("click", () => {
        card.frente = artigo.querySelector(".edit-frente").value.trim() || card.frente;
        card.verso = artigo.querySelector(".edit-verso").value.trim() || card.verso;
        salvar(); cardAtual = null; renderFlashcards();
      });
      artigo.querySelector("[data-cancelar-card]").addEventListener("click", renderFlashcards);
    }));
}

/* ---------- prática ---------- */
function renderPratica() {
  const ling = $("filtro-linguagem").value;
  const dif = $("filtro-dificuldade").value;
  const lista = DESAFIOS.filter((d) =>
    (!ling || d.linguagem === ling) && (!dif || d.dificuldade === dif));
  const resolvidos = DESAFIOS.filter((d) => estado.pratica[d.id]?.resolvido).length;
  $("pratica-contador").textContent = `${resolvidos}/${DESAFIOS.length} resolvidos`;
  $("lista-desafios").innerHTML = lista.length ? lista.map((d) => `
    <button class="desafio" data-id="${d.id}">
      <h3>${estado.pratica[d.id]?.resolvido ? "✓ " : ""}${escapar(d.titulo)}</h3>
      <span class="chip">${d.linguagem}</span><span class="chip">${d.dificuldade}</span>
      <span class="chip">${escapar(d.tema)}</span>
    </button>`).join("")
    : vazio("Nenhum desafio com esse filtro.");
  document.querySelectorAll(".desafio").forEach((el) =>
    el.addEventListener("click", () => abrirDesafio(el.dataset.id)));
}

function abrirDesafio(id) {
  desafioAberto = DESAFIOS.find((d) => d.id === id);
  const d = desafioAberto;
  const s = (estado.pratica[d.id] ??= { codigo: d.codigoInicial, resolvido: false, tentativas: 0 });
  const executa = d.linguagem === "JavaScript" || d.linguagem === "Python";
  const exigencias = (d.exigencias ?? []).map((e) => `<li>${escapar(e)}</li>`).join("");
  const exemplos = (d.exemplos ?? []).map((e) =>
    `<div class="teste">Entrada: <code>${escapar(e.entrada)}</code> → Saída: <code>${escapar(e.saida)}</code></div>`).join("");
  const dicas = (d.dicas ?? []).map((dica, i) =>
    `<details><summary>dica ${i + 1}</summary><p class="gabarito">${escapar(dica)}</p></details>`).join("");
  $("lista-desafios").hidden = true;
  const numeroFase = DESAFIOS.indexOf(d) + 1;
  $("desafio-aberto").innerHTML = `<article class="topico fase-codigo">
    <button class="secundario" id="btn-voltar-desafios">← Mapa de fases</button>
    <p class="migalhas">Prática › Desafio</p>
    <p class="fase-rotulo">FASE ${numeroFase}/${DESAFIOS.length} · ${escapar(d.tema).toUpperCase()} · ${escapar(d.dificuldade).toUpperCase()}</p>
    <h3>${escapar(d.titulo)}</h3>
    <span class="chip">${d.linguagem}</span><span class="chip">${d.dificuldade}</span>
    <span class="chip">${escapar(d.tema)}</span>
    <p>${escapar(d.enunciado)}</p>
    ${exigencias ? `<p><b>Exigências:</b></p><ul>${exigencias}</ul>` : ""}
    ${exemplos}
    ${d.linguagem === "Python" ? `<p class="meta">Python executa no navegador via Pyodide (carrega sob demanda, precisa de internet na primeira vez). Sem internet, use o gabarito e a autocorreção honesta.</p>` : ""}
    ${d.linguagem === "Java" ? `<p class="meta">Java não executa no navegador: code na mão, revele o gabarito e faça autocorreção honesta.</p>` : ""}
    ${dicas}
    <div class="pratica-palco">
      <div class="editor-caixa">
        <label class="terminal-rotulo">TERMINAL DO COVIL — ${d.linguagem}</label>
        <textarea class="codigo terminal-codigo" id="editor" spellcheck="false">${escapar(s.codigo)}</textarea>
      </div>
      <aside class="testes-caixa"><h4>Testes</h4>
        <div class="arena" id="arena" aria-live="polite"><p class="arena-vazia">▶ Arena pronta. Escreve o código e aperta EXECUTAR pra ver ele rodando.</p></div>
        <div id="resultado"></div>
      </aside>
    </div>
    <div class="controles pratica-acoes">
      ${executa ? `<button class="primario btn-executar" id="btn-testar">▶ Executar</button>` : ""}
      <button class="secundario" id="btn-limpar-codigo">⌫ Limpar</button>
      <button class="secundario" id="btn-gabarito">Ver gabarito</button>
      <button class="secundario" data-auto="acertei">Acertei</button>
      <button class="secundario" data-auto="quase">Quase</button>
      <button class="secundario" data-auto="errei">Errei</button>
    </div>
    <div id="gabarito" hidden><pre class="gabarito">${escapar(d.gabarito)}</pre></div>
  </article>`;
  $("btn-voltar-desafios").addEventListener("click", () => {
    $("desafio-aberto").innerHTML = "";
    $("lista-desafios").hidden = false;
    renderPratica();
  });
  $("editor").addEventListener("input", (e) => { s.codigo = e.target.value; salvar(); });
  $("btn-gabarito").addEventListener("click", () => { $("gabarito").hidden = false; });
  $("btn-limpar-codigo").addEventListener("click", () => {
    $("editor").value = d.codigoInicial; s.codigo = d.codigoInicial; salvar(); $("editor").focus();
  });
  $("btn-testar")?.addEventListener("click", async (e) => {
    s.tentativas++;
    e.target.disabled = true;
    $("resultado").innerHTML = "";
    await visualizarExecucao(d, $("editor").value);
    const resultados = d.linguagem === "Python"
      ? await rodarTestesPython(d, $("editor").value)
      : rodarTestes(d, $("editor").value);
    // Testes como inimigos da fase: caem um a um; o que falha mostra onde quebrou.
    const arena = $("arena");
    arena.innerHTML = `<p class="arena-titulo">INIMIGOS DA FASE — ${resultados.length} testes</p><div class="inimigos">${resultados.map((r,i)=>`<span class="inimigo" data-inimigo="${i}"><img src="assets/caras/cansado.png?v=20261212ai" alt=""><small>${i+1}</small></span>`).join("")}</div><div id="arena-log"></div>`;
    const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (let i = 0; i < resultados.length; i++) {
      if (!reduzido) await new Promise((r) => setTimeout(r, 420));
      const el = arena.querySelector(`[data-inimigo="${i}"]`);
      el.classList.add(resultados[i].ok ? "derrotado" : "vivo");
      el.querySelector("img").src = resultados[i].ok ? "assets/caras/comemorando.png?v=20261212ai" : "assets/caras/cansado.png?v=20261212ai";
      tocarSom(resultados[i].ok ? "acerto" : "erro");
      $("arena-log").innerHTML += `<div class="teste ${resultados[i].ok ? "ok" : "erro"}">${resultados[i].ok ? "Inimigo derrotado" : "Ele sobreviveu — quebrou aqui"}: ${escapar(resultados[i].detalhe)}</div>`;
    }
    e.target.disabled = false;
    s.resolvido = resultados.length > 0 && resultados.every((r) => r.ok);
    if (s.resolvido) setTimeout(() => tocarSom("concluir"), 180);
    if (s.resolvido) registrarAtividade();
    salvar(); renderHud();
    $("resultado").innerHTML = s.resolvido
      ? "<p class=\"fase-limpa\">FASE LIMPA! Todos os inimigos caíram. O Caco viu e aprovou.</p>"
      : "<p>Ajusta o código onde quebrou e executa de novo.</p>";
    renderPratica();
  });
  document.querySelectorAll("[data-auto]").forEach((btn) =>
    btn.addEventListener("click", () => {
      tocarSom(btn.dataset.auto === "acertei" ? "acerto" : btn.dataset.auto === "errei" ? "erro" : "clique");
      s.autoavaliacao = btn.dataset.auto;
      s.resolvido = btn.dataset.auto === "acertei";
      s.tentativas++; salvar(); renderPratica();
      $("resultado").innerHTML = `<p>Registrado: ${btn.dataset.auto}.</p>`;
    }));
  $("desafio-aberto").scrollIntoView({ behavior: "smooth" });
}

// Visualização passo a passo da execução (soma 1..N, fila, listas):
// mostra os valores entrando e o acumulador/saída se formando, pra fixar.
async function visualizarExecucao(d, codigo) {
  const arena = $("arena");
  if (!arena) return;
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const espera = (ms) => reduzido ? Promise.resolve() : new Promise((r) => setTimeout(r, ms));
  let passos = null, titulo = "";
  if (/soma/.test(d.id)) {
    const n = d.id.includes("lista") ? null : 5;
    const valores = n ? Array.from({length:n},(_,i)=>i+1) : [1,2,3];
    let acc = 0;
    passos = valores.map((v) => { acc += v; return { entra: v, estado: `acumulador = ${acc}` }; });
    titulo = n ? `Executando soma de 1 até ${n}: cada número entra no acumulador` : "Executando: cada elemento entra no acumulador";
  } else if (/fila/.test(d.id)) {
    passos = [1,2,3].map((v,i)=>({ entra:v, estado:`fila = [${[1,2,3].slice(0,i+1).join(", ")}] · frente sai primeiro (FIFO)` }));
    titulo = "Executando a fila: quem entra primeiro, sai primeiro";
  } else if (/pilha/.test(d.id)) {
    passos = [1,2,3].map((v,i)=>({ entra:v, estado:`pilha = [${[1,2,3].slice(0,i+1).join(", ")}] · topo sai primeiro (LIFO)` }));
    titulo = "Executando a pilha: o último a entrar é o primeiro a sair";
  } else if (d.testes?.[0]?.args) {
    const args = d.testes[0].args;
    passos = args.map((a,i)=>({ entra: JSON.stringify(a), estado:`argumento ${i+1} recebido` }));
    titulo = "Executando com a entrada do primeiro teste";
  }
  if (!passos) { arena.innerHTML = `<p class="arena-titulo">▶ Executando seu código…</p>`; return; }
  arena.innerHTML = `<p class="arena-titulo">▶ ${escapar(titulo)}</p><div class="fluxo"></div><p class="arena-estado mono"></p>`;
  const fluxo = arena.querySelector(".fluxo"), estadoEl = arena.querySelector(".arena-estado");
  for (const passo of passos) {
    fluxo.innerHTML += `<span class="valor-entrando">${escapar(passo.entra)}</span>`;
    estadoEl.textContent = passo.estado;
    await espera(480);
  }
  estadoEl.textContent += " · agora os testes da fase:";
  await espera(350);
}

/* ---------- fase bônus jogável (mini Doom) ---------- */
let jogo = null;
function abrirJogo(area = "") {
  $("jogo-overlay").hidden = false;
  jogo?.parar();
  jogo = criarJogo($("jogo-canvas"), ({ vida, restantes, total, mensagem }) => {
    $("jogo-vida").textContent = `Vida ${vida}%`;
    $("jogo-alvos").textContent = `ALVOS ${total - restantes}/${total}`;
    if (mensagem) $("jogo-status").textContent = mensagem;
  }, temaDoJogo(area));
  jogo.iniciar();
}
$("jogo-fechar").addEventListener("click", () => { sairTelaCheia(); jogo?.parar(); $("jogo-overlay").hidden = true; });
$("jogo-canvas").addEventListener("click", () => jogo?.atirar());
document.querySelectorAll("[data-jogo]").forEach((btn) => {
  const acao = btn.dataset.jogo;
  btn.addEventListener("pointerdown", (e) => { e.preventDefault(); jogo?.controle(acao, true); });
  for (const ev of ["pointerup","pointerleave","pointercancel"])
    btn.addEventListener(ev, () => jogo?.controle(acao, false));
});

/* ---------- perfil: XP, ofensiva e conquistas só aqui ---------- */
const CONQUISTAS = [
  ["Primeiro passo", "Concluir o primeiro tópico", (s) => s.feitosTotal >= 1],
  ["Aquecendo", "Concluir 10 tópicos", (s) => s.feitosTotal >= 10],
  ["Meio do covil", "Concluir 50 tópicos", (s) => s.feitosTotal >= 50],
  ["Base sólida", "Concluir 100 tópicos", (s) => s.feitosTotal >= 100],
  ["Trilha completa", "Concluir os 151 tópicos", (s) => s.feitosTotal >= 151],
  ["Mão na massa", "Fazer 25 exercícios", (s) => s.exerciciosFeitos >= 25],
  ["Sem olhar o gabarito", "Fazer 100 exercícios", (s) => s.exerciciosFeitos >= 100],
  ["Memória afiada", "100 revisões de flashcards", (s) => s.revisoes >= 100],
  ["Arena", "Resolver 10 desafios de prática", (s) => s.desafiosResolvidos >= 10],
  ["Rip and tear", "Resolver todos os desafios", (s) => s.desafiosResolvidos >= s.desafiosTotal],
  ["Ofensiva de 3 dias", "Estudar 3 dias seguidos", (s) => s.ofensiva >= 3],
  ["Ofensiva de 7 dias", "Estudar 7 dias seguidos", (s) => s.ofensiva >= 7],
  ["Bloco fechado", "Concluir um bloco inteiro", (s) => s.porBloco.some((b) => b.feitos === b.total)],
  ["Confiança alta", "Confiança média 8+ num bloco", (s) => s.porBloco.some((b) => b.confiancaMedia >= 8)],
  ["Constância", "20 dias ativos de estudo", (s) => s.diasAtivos >= 20],
];

function aplicarAvatar() {
  const pf = perfil();
  const cor = pf.cor ?? "#b81f2d";
  document.documentElement.style.setProperty("--avatar-cor", cor);
  document.documentElement.style.setProperty("--cor-covil", cor);
  document.body?.style.setProperty("--avatar-cor", cor);
  // HUD: foto/personagem + acessório + nickname (ou nível, sem nickname)
  const foto = $("hud-foto"), emoji = $("hud-personagem");
  const personagem = personagemAtual();
  if (foto) { foto.src = pf.foto || personagem.img; foto.hidden = false;
    foto.style.filter = `drop-shadow(0 0 6px ${cor})`; }
  // so o agente/HUD seguem o perfil; topo e hero tem carinhas proprias
  for (const id of ["caco-agente-img","caco-cabeca-img"]) { const el=$(id); if(el && !pf.foto) el.src = personagem.img; }
  for (const id of ["agente-acessorio","cabeca-acessorio"]) { const el=$(id); if(el) el.innerHTML = pf.foto ? "" : acessorioHtml(); }
  if (emoji) emoji.hidden = true;
  // Personagem conectado: badges do Doom/mini-fase e recompensa
  document.querySelectorAll("[data-jogador-badge]").forEach((el) => {
    el.innerHTML = jogadorBadgeHtml();
  });
  const btnPerfil = $("btn-perfil");
  if (btnPerfil) btnPerfil.textContent = nickname() ? `Perfil · ${nickname()}` : "Perfil";
  const rodape = $("rodape-salvo");
  if (rodape) rodape.textContent = conta?.logado
    ? "Progresso salvo neste aparelho e sincronizado na sua conta."
    : "Progresso salvo neste aparelho.";
}
function ligarPerfil() {
  ligarRecompensa($("perfil"));
  $("btn-fase-bonus-perfil")?.addEventListener("click", () => abrirJogo(areasConcluidas()[0]?.area ?? ""));
  document.querySelectorAll("[data-jogar-area]").forEach((b)=>
    b.addEventListener("click", () => abrirJogo(b.dataset.jogarArea)));
  const pf = perfil();
  document.querySelectorAll("[data-avatar-cor]").forEach((b)=>
    b.addEventListener("click", () => { pf.cor = b.dataset.avatarCor; estado.avatar = {...(estado.avatar??{}), cor: pf.cor}; salvar(); aplicarAvatar(); renderPerfil(); }));
  document.querySelectorAll("[data-avatar-acessorio]").forEach((b)=>
    b.addEventListener("click", () => { pf.acessorio = b.dataset.avatarAcessorio; estado.avatar = {...(estado.avatar??{}), acessorio: pf.acessorio}; salvar(); aplicarAvatar(); renderPerfil(); }));
  document.querySelectorAll("[data-personagem]").forEach((b)=>
    b.addEventListener("click", () => { pf.personagem = b.dataset.personagem; pf.foto = ""; salvar(); aplicarAvatar(); renderPerfil(); }));
  $("perfil-nickname")?.addEventListener("input", (e) => {
    pf.nickname = e.target.value.slice(0, 30); salvar(); aplicarAvatar();
  });
  $("perfil-nickname")?.addEventListener("change", () => renderPerfil());
  $("perfil-foto")?.addEventListener("change", async (e) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    try {
      pf.foto = await lerFotoPerfil(arquivo);
      contaMensagem = "Foto de perfil atualizada.";
    } catch (erro) { contaMensagem = erro.message; }
    salvar(); aplicarAvatar(); renderPerfil();
  });
  $("btn-remover-foto")?.addEventListener("click", () => {
    pf.foto = ""; salvar(); aplicarAvatar(); renderPerfil();
  });
  ligarConta();
  document.querySelectorAll("#perfil [data-no]").forEach((el) =>
    el.addEventListener("click", () => { $("perfil").hidden = true; abrirTopico(el.dataset.no); }));
}
// Foto de perfil: valida tipo/tamanho e reduz pra no máximo 256px,
// pra caber no estado (local e sincronizado) sem pesar.
function lerFotoPerfil(arquivo) {
  return new Promise((resolve, reject) => {
    if (!["image/png", "image/jpeg", "image/webp"].includes(arquivo.type))
      return reject(new Error("Foto precisa ser PNG, JPEG ou WebP."));
    if (arquivo.size > 2 * 1024 * 1024)
      return reject(new Error("Foto grande demais (máximo 2 MB)."));
    const img = new Image();
    const url = URL.createObjectURL(arquivo);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const escala = Math.min(1, 256 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * escala));
      canvas.height = Math.max(1, Math.round(img.height * escala));
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/webp", 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Não consegui ler essa imagem.")); };
    img.src = url;
  });
}

function contaHtml() {
  const consentiu = consentimentoCookies();
  if (!conta) return `<h3>Conta (opcional)</h3><p class="meta">Verificando se há servidor de conta…</p>`;
  if (!conta.backend) return `<h3>Conta (opcional)</h3>
    <p class="meta">Aqui nesta versão (página estática, ex.: GitHub Pages) não há servidor, então <b>login não funciona aqui</b> — e tudo bem: seu progresso fica salvo neste aparelho. A conta por e-mail funciona quando o Covil Dev roda com o backend próprio (<code>node server/server.js</code> hospedado), aí o progresso sincroniza entre celular e computador.</p>`;
  if (!conta.contasAtivas) return `<h3>Conta (opcional)</h3>
    <p class="meta">O servidor está no ar, mas a conta está desligada nele (falta a chave de criptografia <code>COVIL_CHAVE_DADOS</code>). Sem ela a gente não salva dado de ninguém em texto puro. Uso local segue normal.</p>`;
  if (consentiu === "recusado") return `<h3>Conta (opcional)</h3>
    <p class="meta">Você recusou os cookies, então fica sem login, só neste aparelho — como combinado. Pra entrar na conta, aceite o cookie essencial de sessão:</p>
    <div class="controles"><button class="secundario" id="btn-rever-cookies" type="button">Rever cookies</button></div>
    ${contaMensagem ? `<p class="meta" role="status">${escapar(contaMensagem)}</p>` : ""}`;
  if (conta.logado) return `<h3>Conta</h3>
    <p class="meta">Logado como <b>${escapar(conta.email ?? "")}</b>. Progresso e perfil sincronizam criptografados no servidor.</p>
    <div class="controles"><button class="secundario" id="btn-sair-conta" type="button">Sair da conta</button></div>
    ${contaMensagem ? `<p class="meta" role="status">${escapar(contaMensagem)}</p>` : ""}`;
  const cadastrarModo = modoConta === "cadastrar";
  return `<h3>Conta (opcional)</h3>
    <p class="meta">Sem conta, tudo fica só neste aparelho. Com conta, progresso e personagem sincronizam entre aparelhos, criptografados no servidor. Só usamos o cookie essencial de sessão, sem rastreamento.</p>
    <form id="form-conta" class="form-conta">
      <label>E-mail <input id="conta-email" type="email" autocomplete="email" required maxlength="254"></label>
      <label>Senha <input id="conta-senha" type="password" autocomplete="${cadastrarModo ? "new-password" : "current-password"}" required minlength="10" maxlength="128"></label>
      ${cadastrarModo ? `<p class="meta">Senha com pelo menos 10 caracteres. Guarde bem: ainda não há recuperação por e-mail.</p>` : ""}
      <div class="controles">
        <button class="primario" type="submit">${cadastrarModo ? "Criar conta" : "Entrar"}</button>
        <button class="secundario" type="button" id="btn-alternar-conta">${cadastrarModo ? "Já tenho conta" : "Criar conta"}</button>
      </div>
    </form>
    ${contaMensagem ? `<p class="meta" role="status">${escapar(contaMensagem)}</p>` : ""}`;
}

function ligarConta() {
  $("btn-rever-cookies")?.addEventListener("click", () => mostrarBannerCookies(true));
  $("btn-alternar-conta")?.addEventListener("click", () => {
    modoConta = modoConta === "entrar" ? "cadastrar" : "entrar";
    contaMensagem = ""; renderPerfil();
  });
  $("btn-sair-conta")?.addEventListener("click", async () => {
    await sair();
    conta = { ...conta, logado: false, email: null };
    definirSessaoAtiva(false);
    contaMensagem = "Você saiu. Seu progresso continua salvo neste aparelho.";
    aplicarAvatar(); renderPerfil();
  });
  $("form-conta")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (consentimentoCookies() !== "aceito") { mostrarBannerCookies(true); return; }
    const email = $("conta-email").value.trim();
    const senha = $("conta-senha").value;
    contaMensagem = "Um instante…"; renderPerfil();
    try {
      if (modoConta === "cadastrar") {
        contaMensagem = await cadastrar(email, senha);
        modoConta = "entrar";
      } else {
        const { email: emailLogado } = await entrar(email, senha);
        conta = { ...conta, logado: true, email: emailLogado };
        definirSessaoAtiva(true);
        contaMensagem = "Entrou. Sincronizando seu progresso…";
        const sincronizado = await sincronizarEstado(estado).catch(() => null);
        if (sincronizado) { estado = sincronizado; aplicarConfiguracoes(); renderTudo(); }
        contaMensagem = "Entrou e sincronizou. Bom estudo, " + (nickname() || "Slayer") + ".";
      }
    } catch (erro) {
      contaMensagem = erro.message;
    }
    aplicarAvatar(); renderPerfil();
  });
}

function ligarConfiguracoes() {
  ligarRecompensa($("perfil")); // botao Testar no Doom
  document.querySelectorAll("[data-config-tema]").forEach((b) =>
    b.addEventListener("click", () => {
      configuracoes().tema = b.dataset.configTema;
      salvar(); aplicarConfiguracoes(); renderPerfil();
    }));
  document.querySelectorAll("[data-config-hud]").forEach((b) =>
    b.addEventListener("click", () => {
      configuracoes().doomHud = b.dataset.configHud;
      salvar(); aplicarConfiguracoes(); renderPerfil();
    }));
  $("config-doom-brilho")?.addEventListener("input", (e) => {
    configuracoes().doomBrilho = Number(e.target.value);
    aplicarConfiguracoes();
    const valor = $("config-brilho-valor");
    if (valor) valor.textContent = `${e.target.value}%`;
  });
  $("config-doom-brilho")?.addEventListener("change", () => salvar());
  $("btn-exportar-progresso")?.addEventListener("click", () => {
    const blob = new Blob([exportarEstado(estado)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `covil-dev-progresso-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    const msg = $("backup-mensagem");
    if (msg) msg.textContent = "Backup baixado. Guarda esse arquivo num lugar seguro.";
  });
  $("importar-progresso")?.addEventListener("change", async (e) => {
    const arquivo = e.target.files?.[0];
    const msg = $("backup-mensagem");
    if (!arquivo) return;
    try {
      const importado = importarEstado(await arquivo.text());
      if (!confirm("Importar esse backup substitui o progresso atual deste aparelho. Continuar?")) return;
      estado = importado;
      cardAtual = null; fila = [];
      salvar(); aplicarConfiguracoes(); aplicarAvatar(); renderTudo(); renderPerfil();
      const msg2 = $("backup-mensagem");
      if (msg2) msg2.textContent = "Progresso importado. Bem-vindo de volta ao covil.";
    } catch (erro) {
      if (msg) msg.textContent = erro.message;
    } finally { e.target.value = ""; }
  });
}
let perfilAba = "perfil"; // "perfil" | "conquistas" | "configuracoes" | "sair": cada aba só o seu conteúdo
function renderPerfil() {
  const s = estatisticas(topicos, estado, DESAFIOS, mapaExercicios);
  const titulos = ["Novato do covil", "Explorador", "Caçador de bugs", "Slayer de algoritmos", "Mestre do covil"];
  const titulo = titulos[Math.min(s.nivel - 1, titulos.length - 1)];
  const conquistasFeitas = CONQUISTAS.filter(([, , teste]) => teste(s)).length;
  if (perfilAba === "configuracoes" || perfilAba === "sair") {
    const sair = perfilAba === "sair";
    const cfg = configuracoes();
    $("perfil").innerHTML = `
    <div class="mc-painel">
      <h2 class="titulo-tela">${sair ? "Sair" : "Configurações"}</h2>
      ${sair ? "" : `
      <section class="config-bloco" aria-label="Aparência">
        <h3>Aparência</h3>
        <p class="meta">Tema do site inteiro, aplicado na hora e salvo neste aparelho. Automático segue o tema do celular/computador.</p>
        <div class="controles" role="group" aria-label="Tema do site">
          <button class="secundario ${cfg.tema === "auto" ? "selecionada" : ""}" type="button" data-config-tema="auto" aria-pressed="${cfg.tema === "auto"}">◐ Automático</button>
          <button class="secundario ${cfg.tema === "preto" ? "selecionada" : ""}" type="button" data-config-tema="preto" aria-pressed="${cfg.tema === "preto"}">⬛ Escuro</button>
          <button class="secundario ${cfg.tema === "branco" ? "selecionada" : ""}" type="button" data-config-tema="branco" aria-pressed="${cfg.tema === "branco"}">⬜ Claro</button>
        </div>
      </section>
      <section class="config-bloco" aria-label="Doom">
        <h3>Doom</h3>
        <p class="meta">HUD é a barra de vida/munição embaixo do jogo. Iluminação é o brilho da tela do jogo.</p>
        <div class="controles" role="group" aria-label="HUD do Doom">
          <button class="secundario ${cfg.doomHud === "completo" ? "selecionada" : ""}" type="button" data-config-hud="completo" aria-pressed="${cfg.doomHud === "completo"}">HUD completo</button>
          <button class="secundario ${cfg.doomHud === "oculto" ? "selecionada" : ""}" type="button" data-config-hud="oculto" aria-pressed="${cfg.doomHud === "oculto"}">Sem HUD</button>
        </div>
        <label class="config-brilho">Iluminação do Doom: <b id="config-brilho-valor">${cfg.doomBrilho}%</b>
          <input id="config-doom-brilho" type="range" min="60" max="140" step="5" value="${cfg.doomBrilho}" aria-label="Iluminação do Doom">
        </label>
        <div class="controles"><button class="btn-jogo" type="button" data-doom>▶ Testar no Doom</button></div>
      </section>`}
      ${sair && !conta?.logado
        ? `<p class="meta">Você não está logado em nenhuma conta — seu progresso fica salvo neste aparelho.</p>
           <div class="controles"><button class="secundario" id="btn-ir-config" type="button">Ir para Configurações</button></div>`
        : contaHtml()}
      ${sair ? "" : `<section class="config-bloco" aria-label="Backup do progresso">
        <h3>Backup do progresso</h3>
        <p class="meta">Baixa um arquivo JSON com todo o seu progresso (aulas, flashcards, prática, perfil). Se limpar o navegador ou trocar de aparelho, importa aqui e volta tudo. O arquivo leva também sua foto e conversa com o Caco: guarda, não posta.</p>
        <div class="controles">
          <button class="secundario" id="btn-exportar-progresso" type="button">⬇ Exportar progresso</button>
          <label class="secundario btn-foto">⬆ Importar progresso<input id="importar-progresso" type="file" accept="application/json,.json" hidden></label>
        </div>
        <p class="meta" id="backup-mensagem" role="status"></p>
      </section>
      <div class="controles"><button class="link-botao" id="btn-cookies-config" type="button">Cookies e privacidade</button></div>
      <section class="config-bloco creditos" aria-label="Créditos">
        <h3>Créditos</h3>
        <p class="meta"><b>Covil Dev</b> — criado por <b>Luis Renato Silva Fernandes</b>. O Caco é desenho original dele, no traço e na hachura dele.</p>
        <p class="meta">Doom: episódio shareware (1993, v1.9) da id Software, liberado para redistribuição como shareware, rodando via js-dos/DOSBox no navegador. Não é o jogo comercial completo e não tem afiliação com a id Software.</p>
        <p class="meta">Estudo primeiro: trilha, exercícios, flashcards e prática gratuitos, com o Doom só como recompensa no fim.</p>
      </section>`}
    </div>`;
    ligarConta();
    ligarConfiguracoes();
    $("btn-cookies-config")?.addEventListener("click", () => mostrarBannerCookies(true));
    $("btn-ir-config")?.addEventListener("click", () => navegar("configuracoes"));
    return;
  }
  if (perfilAba === "conquistas") {
    $("perfil").innerHTML = `
    <div class="mc-painel">
      <h2 class="titulo-tela">Conquistas</h2>
      <p class="meta">${conquistasFeitas}/${CONQUISTAS.length}</p>
      <div class="conquistas">${CONQUISTAS.map(([nome, desc, teste], i) => `
      <div class="conquista ${teste(s) ? "desbloqueada" : ""}">
        <img src="assets/caras/${teste(s) ? ["comemorando","feliz","acessorios"][i % 3] : ["dormindo","cansado","pensando"][i % 3]}.png?v=20261212ai" alt="">
        <b>${nome}</b><small>${desc}</small>
      </div>`).join("")}</div>
    </div>`;
    return;
  }
  $("perfil").innerHTML = `
    <div class="mc-painel">
      <div class="mc-criacao">
        <span class="perfil-retrato mc-retrato" style="--avatar-cor:${escapar(perfil().cor ?? "#b81f2d")}">${rostoHtml("avatar-rosto")}</span>
        <div class="mc-opcoes">
          <label class="perfil-campo mc-nome">Nome
            <input id="perfil-nickname" type="text" maxlength="30" placeholder="DevCovil"
              value="${escapar(perfil().nickname ?? "")}" autocomplete="nickname"></label>
          <small class="mc-nivel">Nv ${s.nivel} · ${titulo} · ${s.xp.toLocaleString("pt-BR")} XP</small>
          <div class="mc-linha"><span>Cara</span><div class="avatar-opcoes mc-caras">${Object.entries(PERSONAGENS).map(([id, pers]) =>
            `<button type="button" class="mc-slot ${perfil().personagem === id && !perfil().foto ? "selecionada" : ""}" data-personagem="${id}" aria-pressed="${perfil().personagem === id && !perfil().foto}" title="${pers.nome}"><img src="${pers.img}" alt="${pers.nome}"></button>`).join("")}</div></div>
          <div class="mc-linha"><span>Cor</span><div class="avatar-opcoes">${["#b81f2d","#7d8c3a","#c97a26","#8a5aa0","#3a7d8c","#e8dcc8"].map((c)=>
            `<button type="button" class="avatar-cor ${(perfil().cor ?? "#b81f2d") === c ? "selecionada" : ""}" data-avatar-cor="${c}" style="background:${c}" aria-label="Cor ${c}" aria-pressed="${(perfil().cor ?? "#b81f2d") === c}"></button>`).join("")}</div></div>
          <div class="mc-linha"><span>Acessório</span><div class="avatar-opcoes mc-acessorios">${Object.entries(ACESSORIOS).map(([id, ac]) =>
            `<button type="button" class="mc-slot ${perfil().acessorio === id ? "selecionada" : ""}" data-avatar-acessorio="${id}" aria-pressed="${perfil().acessorio === id}" title="${ac.nome}">${ac.img ? `<img src="${ac.img}" alt="${ac.nome}">` : "—"}</button>`).join("")}</div></div>
          <div class="controles mc-foto">
            <label class="secundario btn-foto">Foto<input id="perfil-foto" type="file" accept="image/png,image/jpeg,image/webp" hidden></label>
            ${perfil().foto ? `<button type="button" class="secundario" id="btn-remover-foto">Remover foto</button>` : ""}
          </div>
        </div>
      </div>
      ${areasConcluidas().length ? `<button class="fase-bonus" id="btn-fase-bonus-perfil">Mini-fase desbloqueada — jogar</button>` : ""}
      ${recompensaHtml()}
    </div>`;
  ligarPerfil();
}

$("btn-perfil").addEventListener("click", () =>
  navegar($("perfil").hidden ? "perfil" : "inicio"));

/* ---------- Caco agente: chat + desempenho ---------- */
let cacoAba = "chat";

function renderCaco() {
  document.querySelectorAll("[data-caco-aba]").forEach((b) =>
    b.classList.toggle("ativa", b.dataset.cacoAba === cacoAba));
  $("caco-chat-rodape").hidden = cacoAba !== "chat";
  if (cacoAba === "desempenho") { renderDesempenho(); return; }
  const mensagens = estado.cacoMensagens ?? [];
  $("caco-corpo").innerHTML = `<div class="caco-mensagens">${
    mensagens.length
      ? mensagens.map((m) => `<div class="msg ${m.autor}">${escapar(m.texto)}</div>`).join("")
      : `<div class="msg caco">Fala. Sou o Caco, acompanho seu desempenho aqui no covil e tiro suas dúvidas da trilha. Pergunta o que estudar hoje ou pede um teste.</div>`
  }</div>`;
  $("caco-corpo").scrollTop = $("caco-corpo").scrollHeight;
}

function renderDesempenho() {
  const s = estatisticas(topicos, estado, DESAFIOS, mapaExercicios);
  const areas = [...s.porArea].sort((a, b) => a.pct - b.pct).slice(0, 6);
  $("caco-corpo").innerHTML = `
    <div class="stat"><b>${s.feitosTotal}/${s.totalTopicos} tópicos · nível ${s.nivel} · ${s.xp} XP</b>
      <small>${s.diasProva >= 0 ? `Faltam ${s.diasProva} dias pra prova do TCE-GO · ` : ""}dias e ofensiva ficam no Perfil</small></div>
    ${s.porBloco.map((b) => `<div class="stat"><b>${b.nome}: ${b.feitos}/${b.total} (${b.pct}%)</b>
      <small>Estudando ${b.estudando} · revisar ${b.revisar} · confiança média ${b.confiancaMedia}/10${b.proximo ? ` · próximo: ${escapar(b.proximo.titulo)}` : " · bloco concluído"}</small>
      <div class="barra"><i style="width:${b.pct}%"></i></div></div>`).join("")}
    <div class="stat"><b>Exercícios ${s.exerciciosFeitos}/${s.exerciciosTotal} · Flashcards ${s.cardsHoje} hoje · Prática ${s.desafiosResolvidos}/${s.desafiosTotal}</b>
      <small>${s.revisoes} revisões de flashcards no total</small></div>
    <div class="stat"><b>Áreas que pedem atenção</b>
      <small>${areas.map((a) => `${escapar(a.area)} (${a.pct}%)`).join(" · ") || "sem dados ainda"}</small></div>
    ${s.fracos.length ? `<div class="stat"><b>Pontos fracos</b>
      <small>${s.fracos.map((t) => escapar(t.titulo)).join(" · ")}</small></div>` : ""}
    <div class="stat"><b>Sugestão do Caco</b>
      <small>${s.cardsHoje > 0 ? `Revisa os ${s.cardsHoje} flashcards de hoje e ` : ""}ataca o próximo tópico da fila, um passo de cada vez.</small></div>`;
}

/* Caras do agente (desenho do Luis): mudam conforme a conversa. */
const CARAS_CACO = {
  normal: ["assets/caco.png?v=20261212ai", "acompanha seu desempenho e tira dúvidas"],
  pensando: ["assets/caras/pensando.png?v=20261212ai", "pensando na sua pergunta…"],
  feliz: ["assets/caras/feliz.png?v=20261212ai", "de boa, bora estudar"],
  comemorando: ["assets/caras/comemorando.png?v=20261212ai", "mandou bem!"],
  cansado: ["assets/caras/cansado.png?v=20261212ai", "calma, um passo de cada vez"],
  dormindo: ["assets/caras/dormindo.png?v=20261212ai", "cochilando… toca pra acordar"],
};
let timerCochiloCaco = null;
function mudarCaraCaco(cara) {
  const escolhida = personagemAtual();
  const [img, rotulo] = cara === "normal"
    ? [escolhida.img, `sua carinha: ${escolhida.nome}`]
    : (CARAS_CACO[cara] ?? [escolhida.img, escolhida.nome]);
  for (const id of ["caco-agente-img", "caco-cabeca-img"]) {
    const el = $(id); if (el) el.src = img;
  }
  const estadoEl = $("caco-estado"); if (estadoEl) estadoEl.textContent = rotulo;
  $("btn-caco")?.setAttribute("aria-label", `Abrir o Caco, ${rotulo} (arraste para mover)`);
  clearTimeout(timerCochiloCaco);
  timerCochiloCaco = setTimeout(() => {
    if ($("painel-caco")?.hidden) mudarCaraCaco("dormindo");
  }, 60000);
}
function caraDaResposta(pergunta, resposta) {
  const p = pergunta.toLowerCase(), r = resposta.toLowerCase();
  if (/parabéns|acertou|mandou bem|correto|perfeito|isso aí|concluiu|desbloqueado|excelente/.test(r)) return "comemorando";
  if (/erro|errei|difícil|travad|não consigo|nao consigo|falhou|problema|desculpa|não consegui|tenta de novo|confuso|perdido/.test(p + " " + r)) return "cansado";
  return "feliz";
}
for (const [img] of Object.values(CARAS_CACO)) { const i = new Image(); i.src = img; }
mudarCaraCaco("normal");

async function enviarAoCaco(pergunta) {
  const texto = pergunta.trim();
  if (!texto) return;
  estado.cacoMensagens ??= [];
  estado.cacoMensagens.push({ autor: "eu", texto });
  estado.cacoMensagens.push({ autor: "caco", texto: "…" });
  salvar(); renderCaco(); mudarCaraCaco("pensando");
  try {
    await garantirExercicios();
    const { resposta } = await perguntarAoCaco(texto, topicos, estado, DESAFIOS, mapaExercicios);
    estado.cacoMensagens[estado.cacoMensagens.length - 1] = { autor: "caco", texto: resposta };
    mudarCaraCaco(caraDaResposta(texto, resposta));
    tocarSom(caraDaResposta(texto, resposta) === "comemorando" ? "acerto" : "clique");
  } catch {
    estado.cacoMensagens[estado.cacoMensagens.length - 1] =
      { autor: "caco", texto: "Deu um erro aqui do meu lado. Tenta de novo daqui a pouco." };
    mudarCaraCaco("cansado");
    tocarSom("erro");
  }
  estado.cacoMensagens = estado.cacoMensagens.slice(-60);
  salvar(); renderCaco();
}

/* Bolinha arrastável (estilo AssistiveTouch) + painel ancorado nela.
   Arrasta com mouse ou dedo; ao soltar gruda na borda mais próxima e
   a posição fica salva. Toque/clique curto abre e fecha o chat. */
const CHAVE_POS_CACO = "covil-caco-posicao";
const btnCaco = $("btn-caco");
const painelCaco = $("painel-caco");
let posCaco = null; // {x, y, lado}

function tamanhoBolinha() { return btnCaco.offsetWidth || 56; }

function aplicarPosCaco(animar = false) {
  if (!posCaco) return;
  btnCaco.classList.toggle("grudando", animar);
  btnCaco.style.left = `${posCaco.x}px`;
  btnCaco.style.top = `${posCaco.y}px`;
  btnCaco.style.right = "auto";
  btnCaco.style.bottom = "auto";
  if (!painelCaco.hidden) posicionarPainelCaco();
}

/* Painel mexivel: arrasta pelo cabecalho, redimensiona pelo canto,
   minimiza pra barrinha do cabecalho; posicao/tamanho ficam salvos. */
const CHAVE_PAINEL_CACO = "covil-caco-painel";
let painelLivre = null; // {x,y,largura,altura,minimizado} quando o usuario mexeu
try { painelLivre = JSON.parse(localStorage.getItem(CHAVE_PAINEL_CACO) || "null"); } catch { painelLivre = null; }
function salvarPainelCaco() {
  try { localStorage.setItem(CHAVE_PAINEL_CACO, JSON.stringify(painelLivre)); } catch { /* sem storage */ }
}
function viewportVisivel() {
  const vv = window.visualViewport;
  return { largura: vv?.width || document.documentElement.clientWidth,
    altura: vv?.height || window.innerHeight,
    topo: vv?.offsetTop || 0, esquerda: vv?.offsetLeft || 0 };
}
function limitarPainel(x, y, largura, altura) {
  const vp = viewportVisivel(), vw = vp.largura, vh = vp.altura;
  largura = Math.min(Math.max(largura, Math.min(220, vw - 16)), vw - 16);
  altura = Math.min(Math.max(altura, Math.min(220, vh - 16)), vh - 16);
  return { largura, altura,
    x: Math.min(Math.max(x, vp.esquerda + 8), Math.max(vp.esquerda + 8, vp.esquerda + vw - largura - 8)),
    y: Math.min(Math.max(y, vp.topo + 8), Math.max(vp.topo + 8, vp.topo + vh - altura - 8)) };
}
function posicionarPainelCaco() {
  if (!posCaco) return;
  let caixa;
  if (painelLivre) {
    caixa = limitarPainel(painelLivre.x, painelLivre.y, painelLivre.largura, painelLivre.altura);
    // nao grava o tamanho clampado (teclado aberto encolhe so na tela)
  } else if (document.documentElement.clientWidth <= 760) {
    const vp = viewportVisivel();
    const largura = Math.min(360, vp.largura - 16);
    caixa = limitarPainel(vp.esquerda + vp.largura - largura - 8, vp.topo + vp.altura,
      largura, Math.min(520, vp.altura - 16));
  } else {
    const p = posicaoPainel(
      { x: posCaco.x, y: posCaco.y, tam: tamanhoBolinha() },
      { largura: 360, alturaMax: 520 },
      document.documentElement.clientWidth, window.innerHeight);
    caixa = limitarPainel(p.left, p.top, p.largura, p.altura);
    painelCaco.dataset.lado = p.lado;
    painelCaco.dataset.vertical = p.vertical;
  }
  // Mobile igual ao desktop: posicao/tamanho livres (arrasta pra qualquer
  // lado, diminui pelo canto); so o clamp da tela visivel segura dentro.
  painelCaco.style.left = `${caixa.x}px`;
  painelCaco.style.top = `${caixa.y}px`;
  painelCaco.style.right = "auto";
  painelCaco.style.bottom = "auto";
  painelCaco.style.width = `${caixa.largura}px`;
  const minimizado = Boolean(painelLivre?.minimizado);
  painelCaco.classList.toggle("minimizado", minimizado);
  painelCaco.style.height = minimizado ? "auto" : `${caixa.altura}px`;
  painelCaco.style.maxHeight = minimizado ? "none" : `${caixa.altura}px`;
  const btnMin = $("caco-minimizar");
  if (btnMin) { btnMin.textContent = minimizado ? "▢" : "–";
    btnMin.setAttribute("aria-expanded", String(!minimizado));
    btnMin.setAttribute("aria-label", minimizado ? "Restaurar o chat" : "Minimizar o chat"); }
}
function alternarMinimizarCaco() {
  const r = painelCaco.getBoundingClientRect();
  painelLivre = { ...(painelLivre ?? {}), x: r.left, y: r.top,
    largura: r.width, altura: painelLivre?.altura ?? Math.max(r.height, 360),
    minimizado: !painelLivre?.minimizado };
  salvarPainelCaco(); posicionarPainelCaco(); tocarSom("clique");
}

function salvarPosCaco() {
  try {
    localStorage.setItem(CHAVE_POS_CACO, JSON.stringify({
      lado: posCaco.lado,
      yRatio: window.innerHeight ? posCaco.y / window.innerHeight : 0.8,
    }));
  } catch { /* sem storage, segue sem salvar */ }
}

function restaurarPosCaco() {
  const tam = tamanhoBolinha();
  let salvo = null;
  try { salvo = JSON.parse(localStorage.getItem(CHAVE_POS_CACO) || "null"); } catch { salvo = null; }
  if (salvo && (salvo.lado === "esquerda" || salvo.lado === "direita")) {
    const x = salvo.lado === "esquerda" ? 10 : document.documentElement.clientWidth - tam - 10;
    const y = (Number(salvo.yRatio) || 0.8) * window.innerHeight;
    posCaco = { ...limitarBolinha(x, y, document.documentElement.clientWidth, window.innerHeight, tam), lado: salvo.lado };
  } else {
    // Padrão: direita, acima do HUD.
    posCaco = { ...limitarBolinha(document.documentElement.clientWidth - tam - 12,
      window.innerHeight - tam - 104, document.documentElement.clientWidth, window.innerHeight, tam), lado: "direita" };
  }
  aplicarPosCaco();
}

function alternarPainelCaco(abrir) {
  painelCaco.hidden = !abrir;
  // Aberto, so o painel: a carinha flutuante some (nada solto fora da interface).
  btnCaco.hidden = abrir;
  btnCaco.setAttribute("aria-expanded", String(abrir));
  btnCaco.classList.toggle("aberto", abrir);
  tocarSom(abrir ? "abrir" : "fechar");
  if (abrir) { posicionarPainelCaco(); renderCaco(); mudarCaraCaco("normal"); }
}

let arrastoCaco = null;
let suprimirCliqueCaco = false;
btnCaco.addEventListener("pointerdown", (e) => {
  arrastoCaco = {
    id: e.pointerId, inicioX: e.clientX, inicioY: e.clientY,
    origemX: posCaco.x, origemY: posCaco.y, moveu: false,
  };
  btnCaco.setPointerCapture?.(e.pointerId);
});
btnCaco.addEventListener("pointermove", (e) => {
  if (!arrastoCaco || e.pointerId !== arrastoCaco.id) return;
  const dx = e.clientX - arrastoCaco.inicioX;
  const dy = e.clientY - arrastoCaco.inicioY;
  if (!arrastoCaco.moveu && Math.hypot(dx, dy) < 7) return;
  arrastoCaco.moveu = true;
  btnCaco.classList.add("arrastando");
  posCaco = { ...limitarBolinha(arrastoCaco.origemX + dx, arrastoCaco.origemY + dy,
    document.documentElement.clientWidth, window.innerHeight, tamanhoBolinha()), lado: posCaco.lado };
  aplicarPosCaco();
});
function fimArrastoCaco(e) {
  if (!arrastoCaco || e.pointerId !== arrastoCaco.id) return;
  const moveu = arrastoCaco.moveu;
  arrastoCaco = null;
  btnCaco.classList.remove("arrastando");
  if (moveu) {
    suprimirCliqueCaco = true;
    posCaco = grudarBorda(posCaco.x, posCaco.y,
      document.documentElement.clientWidth, window.innerHeight, tamanhoBolinha());
    aplicarPosCaco(true);
    salvarPosCaco();
  }
}
btnCaco.addEventListener("pointerup", fimArrastoCaco);
btnCaco.addEventListener("pointercancel", fimArrastoCaco);
btnCaco.addEventListener("click", () => {
  if (suprimirCliqueCaco) { suprimirCliqueCaco = false; return; }
  alternarPainelCaco(painelCaco.hidden);
});
btnCaco.addEventListener("keydown", (e) => {
  const passo = e.shiftKey ? 48 : 16;
  const delta = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0],
    ArrowUp: [0, -passo], ArrowDown: [0, passo] }[e.key];
  if (!delta) return;
  e.preventDefault();
  posCaco = grudarBorda(posCaco.x + delta[0], posCaco.y + delta[1],
    document.documentElement.clientWidth, window.innerHeight, tamanhoBolinha());
  aplicarPosCaco(true);
  salvarPosCaco();
});
$("caco-fechar").addEventListener("click", () => alternarPainelCaco(false));
$("caco-minimizar")?.addEventListener("click", alternarMinimizarCaco);
/* Clicar/tocar fora do chat fecha o agente, sem precisar do X.
   Cliques dentro do painel (incl. arrastar/redimensionar) e na bolinha
   que abre o chat nao fecham. */
document.addEventListener("pointerdown", (e) => {
  if (painelCaco.hidden) return;
  if (painelCaco.contains(e.target) || btnCaco.contains(e.target)) return;
  alternarPainelCaco(false);
});
document.querySelector(".caco-cabeca")?.addEventListener("dblclick", (e) => {
  if (!e.target.closest("button")) alternarMinimizarCaco();
});
/* Arrastar o painel pelo cabecalho (mouse e dedo). */
let arrastoPainel = null;
document.querySelector(".caco-cabeca")?.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button")) return;
  const r = painelCaco.getBoundingClientRect();
  arrastoPainel = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top,
    largura: r.width, altura: painelLivre?.altura ?? Math.max(r.height, 360) };
  e.currentTarget.setPointerCapture?.(e.pointerId);
});
document.querySelector(".caco-cabeca")?.addEventListener("pointermove", (e) => {
  if (!arrastoPainel || e.pointerId !== arrastoPainel.id) return;
  painelLivre = { ...(painelLivre ?? {}),
    ...limitarPainel(e.clientX - arrastoPainel.dx, e.clientY - arrastoPainel.dy,
      arrastoPainel.largura, arrastoPainel.altura),
    minimizado: Boolean(painelLivre?.minimizado) };
  posicionarPainelCaco();
});
for (const ev of ["pointerup", "pointercancel"])
  document.querySelector(".caco-cabeca")?.addEventListener(ev, () => {
    if (arrastoPainel) { arrastoPainel = null; salvarPainelCaco(); }
  });
/* Redimensionar arrastando qualquer canto: menor ou maior, sem minimizar.
   O canto oposto fica ancorado; tamanho/posicao salvos. Duplo clique
   num canto volta ao tamanho padrao. */
let redimPainel = null;
document.querySelectorAll("[data-redim]").forEach((alca) => {
  alca.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation();
    const r = painelCaco.getBoundingClientRect();
    redimPainel = { id: e.pointerId, dir: alca.dataset.redim,
      x: r.left, y: r.top, largura: r.width, altura: r.height,
      inicioX: e.clientX, inicioY: e.clientY };
    alca.setPointerCapture?.(e.pointerId);
    painelCaco.classList.add("redimensionando");
  });
  alca.addEventListener("pointermove", (e) => {
    if (!redimPainel || e.pointerId !== redimPainel.id) return;
    const dx = e.clientX - redimPainel.inicioX;
    const dy = e.clientY - redimPainel.inicioY;
    let { x, y, largura, altura } = redimPainel;
    if (redimPainel.dir.includes("e")) largura += dx;
    if (redimPainel.dir.includes("s")) altura += dy;
    if (redimPainel.dir.includes("w")) { largura -= dx; x += dx; }
    if (redimPainel.dir.includes("n")) { altura -= dy; y += dy; }
    // limites: minimo legivel, maximo a tela; ancoragem do canto oposto
    const vw = viewportVisivel().largura, vh = viewportVisivel().altura;
    largura = Math.min(Math.max(largura, Math.min(220, vw - 16)), vw - 16);
    altura = Math.min(Math.max(altura, Math.min(220, vh - 16)), vh - 16);
    if (redimPainel.dir.includes("w")) x = redimPainel.x + redimPainel.largura - largura;
    if (redimPainel.dir.includes("n")) y = redimPainel.y + redimPainel.altura - altura;
    painelLivre = { ...(painelLivre ?? {}), minimizado: false,
      ...limitarPainel(x, y, largura, altura) };
    posicionarPainelCaco();
  });
  for (const ev of ["pointerup", "pointercancel"])
    alca.addEventListener(ev, () => {
      if (redimPainel) { redimPainel = null; salvarPainelCaco();
        painelCaco.classList.remove("redimensionando"); }
    });
  alca.addEventListener("dblclick", () => {
    const r = painelCaco.getBoundingClientRect();
    painelLivre = { ...(painelLivre ?? {}), minimizado: false,
      ...limitarPainel(r.left, r.top, 360, 520) };
    salvarPainelCaco(); posicionarPainelCaco();
  });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !painelCaco.hidden) alternarPainelCaco(false);
});
window.addEventListener("resize", () => {
  if (!posCaco) return;
  const tam = tamanhoBolinha();
  const x = posCaco.lado === "esquerda" ? 10 : document.documentElement.clientWidth - tam - 10;
  posCaco = { ...limitarBolinha(x, posCaco.y, document.documentElement.clientWidth, window.innerHeight, tam), lado: posCaco.lado };
  aplicarPosCaco();
});
window.visualViewport?.addEventListener("resize", () => {
  if (!painelCaco.hidden) posicionarPainelCaco();
});
$("caco-entrada")?.addEventListener("focus", () => {
  setTimeout(() => { if (!painelCaco.hidden) posicionarPainelCaco(); }, 60);
});
restaurarPosCaco();
document.querySelectorAll("[data-caco-aba]").forEach((b) =>
  b.addEventListener("click", () => { cacoAba = b.dataset.cacoAba; renderCaco(); }));
document.querySelectorAll("[data-pergunta]").forEach((b) =>
  b.addEventListener("click", () => enviarAoCaco(b.dataset.pergunta)));
$("caco-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const entrada = $("caco-entrada");
  enviarAoCaco(entrada.value);
  entrada.value = "";
});

/* ---------- sons em tudo + silenciar ---------- */
function atualizarBotaoSom() {
  const b = $("btn-som"); if (!b) return;
  b.textContent = somAtivo() ? "♪ Som ligado" : "♪ Som desligado";
  b.setAttribute("aria-pressed", String(!somAtivo()));
  b.title = somAtivo() ? "Silenciar os sons do covil" : "Ligar os sons do covil";
}
$("btn-som")?.addEventListener("click", () => { alternarSom(); atualizarBotaoSom(); });
atualizarBotaoSom();
// Clique em qualquer botao/link: "pique" de selecao nas escolhas, clique comum no resto.
// Botoes com som proprio (acerto/erro/concluir) ficam de fora pra nao duplicar.
document.addEventListener("click", (e) => {
  const alvo = e.target.closest?.("button, a, summary");
  if (!alvo || alvo.disabled || alvo.id === "btn-som" || alvo.id === "btn-caco") return;
  if (alvo.matches("#btn-concluir-aula, [data-corrigir], #btn-testar, [data-nota], [data-auto], #btn-aceitar-avaliacao, #caco-fechar, .doom-touch-btn")) return;
  const escolha = alvo.closest(".menu-item, .bloco, .cartao-area, .linha-topico, .desafio, .cartao-link, .hotbar, .abas, .caco-abas, .personagem-opcao, .avatar-cor, .trilha");
  tocarSom(escolha ? "selecionar" : "clique");
}, true);
document.addEventListener("change", (e) => {
  if (e.target.matches?.("select, input[type=radio]")) tocarSom("selecionar");
});

/* ---------- navegação e início ---------- */
function renderTudo() { renderProgresso(); renderLobby(); if (areaAberta && !topicoAberto) renderAreaAberta(); }

function navegar(destino) {
  document.body.dataset.tela = destino;
  const cabecaEstudos = $("estudos-cabeca");
  if (cabecaEstudos) cabecaEstudos.hidden = destino !== "estudos";
  document.querySelectorAll(".menu-item").forEach((b) =>
    b.classList.toggle("ativa", b.dataset.destino === destino));
  // Perfil, Conquistas, Configurações e Sair: só essa aba, nada das outras embaixo.
  if (["perfil", "conquistas", "configuracoes", "sair"].includes(destino)) {
    perfilAba = destino;
    mostrarSecao("perfil");
    $("btn-perfil").setAttribute("aria-expanded", "true");
    garantirExercicios().then(() => {
      if (!$("perfil").hidden && perfilAba === destino) renderPerfil();
    });
    renderPerfil();
    window.scrollTo({ top: 0 });
    return;
  }
  // Início, Estudos, Prática e Flashcards: esconde o perfil e mostra só a seção dela.
  const aba = destino === "pratica" ? "pratica"
    : destino === "flashcards" ? "flashcards" : "topicos";
  document.querySelector(`#abas button[data-aba="${aba}"]`)?.click();
  window.scrollTo({ top: 0 });
}
document.querySelectorAll(".menu-item").forEach((btn) =>
  btn.addEventListener("click", () => navegar(btn.dataset.destino)));
document.querySelectorAll("[data-atalho]").forEach((btn) =>
  btn.addEventListener("click", () => navegar(btn.dataset.atalho)));

document.querySelectorAll("#abas button").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll("#abas button").forEach((b) => b.classList.toggle("ativa", b === btn));
    topicoAberto = null;
    areaAberta = null;
    $("perfil").hidden = true;
    $("btn-perfil")?.setAttribute("aria-expanded", "false");
    $("secao-topico").hidden = true;
    $("secao-area").hidden = true;
    for (const aba of ["topicos", "flashcards", "pratica"])
      $(`secao-${aba}`).hidden = aba !== btn.dataset.aba;
    if (btn.dataset.aba === "flashcards") renderFlashcards();
    if (btn.dataset.aba === "pratica") renderPratica();
  }));

// Clicar no logo (ou no Caco do topo) volta pro início: aba Tópicos, lobby, topo da página.
$("home").addEventListener("click", (e) => {
  e.preventDefault();
  const home = $("home");
  home.classList.remove("logo-animando"); void home.offsetWidth; home.classList.add("logo-animando");
  home.querySelector(".logo img")?.addEventListener("animationend",
    () => home.classList.remove("logo-animando"), { once: true });
  navegar("inicio");
  document.querySelector('#abas button[data-aba="topicos"]').click();
  voltarParaLobby();
  window.scrollTo({ top: 0 });
});

// Tela de carregamento: some depois que os tópicos carregam (mínimo de 1 s pra animação).
const inicioCarga = performance.now();
function esconderCarregando() {
  const el = $("carregando");
  if (!el || el.dataset.saindo) return;
  el.dataset.saindo = "1";
  setTimeout(() => {
    el.classList.add("sai");
    setTimeout(() => el.remove(), 900);
  }, Math.max(0, 1000 - (performance.now() - inicioCarga)));
}

$("filtro-linguagem").addEventListener("change", renderPratica);
$("filtro-dificuldade").addEventListener("change", renderPratica);
$("btn-criar-card").addEventListener("click", () => {
  const frente = $("novo-frente").value.trim();
  const verso = $("novo-verso").value.trim();
  if (!frente || !verso) return;
  estado.cardsProprios.push({
    id: `proprio-${Date.now()}`, frente, verso, bloco: $("novo-bloco").value,
  });
  salvar();
  $("novo-frente").value = ""; $("novo-verso").value = "";
  cardAtual = null; renderFlashcards();
});

function aplicarHash() {
  const aulaHash = location.hash.match(/^#aula\/(.+)$/)?.[1];
  const areaHash = location.hash.match(/^#area\/([^/]+)\/(.+)$/);
  if (aulaHash) abrirTopico(aulaHash);
  else if (areaHash) abrirArea(areaHash[1], decodeURIComponent(areaHash[2]));
  else if (topicoAberto || areaAberta) voltarParaLobby();
}
window.addEventListener("popstate", aplicarHash);
onSyncChange?.((ativo) => {
  $("sync-status").textContent = ativo ? "Sincronizado com a sua conta do covil." : "";
});
/* ---------- banner de cookies ---------- */
function mostrarBannerCookies(forcar = false) {
  const banner = $("banner-cookies");
  if (!banner) return;
  banner.hidden = !(forcar || !consentimentoCookies());
}
$("cookies-aceitar")?.addEventListener("click", async () => {
  definirConsentimentoCookies("aceito");
  mostrarBannerCookies();
  await atualizarConta();
  if (!$("perfil").hidden) renderPerfil();
});
$("cookies-recusar")?.addEventListener("click", async () => {
  definirConsentimentoCookies("recusado");
  mostrarBannerCookies();
  if (conta?.logado) { await sair(); conta = { ...conta, logado: false, email: null }; }
  definirSessaoAtiva(false);
  contaMensagem = "Cookies recusados: uso local, sem login. Nada quebrou.";
  aplicarAvatar();
  if (!$("perfil").hidden) renderPerfil();
});
$("btn-cookies")?.addEventListener("click", () => mostrarBannerCookies(true));

// Descobre backend/conta e, se logado + cookies aceitos, sincroniza.
async function atualizarConta() {
  conta = await verificarConta();
  const podeSincronizar = conta.logado && consentimentoCookies() === "aceito";
  definirSessaoAtiva(podeSincronizar);
  aplicarAvatar();
  if (podeSincronizar) {
    const sincronizado = await sincronizarEstado(estado).catch(() => null);
    if (sincronizado) {
      estado = sincronizado;
      aplicarConfiguracoes();
      renderTudo(); aplicarAvatar();
      if (!$("perfil").hidden) renderPerfil();
    }
  }
  return conta;
}

async function iniciar() {
  // Lobby limpo: ao abrir, aparecem de imediato as áreas do bloco Base.
  blocoAtivo = "base";
  $("lista-areas").innerHTML = `<div class="carregando-caco"><img src="assets/caco.png?v=20261212ai" alt="Caco"><p>Carregando o covil<span class="pontinhos"></span></p></div>`;
  try {
    topicos = await carregarTopicos();
  } catch (erro) {
    $("lista-areas").innerHTML = `<div class="vazio"><img src="assets/caco.png?v=20261212ai" alt="Caco">
      <p>Não consegui carregar os tópicos (${escapar(erro.message)}). Confere a conexão e tenta de novo.</p>
      <button class="primario" id="btn-retry-topicos">Tentar de novo</button></div>`;
    $("btn-retry-topicos").addEventListener("click", iniciar);
    esconderCarregando();
    return;
  }
  renderTudo(); aplicarAvatar();
  aplicarHash();
  esconderCarregando();
  mostrarBannerCookies();
  atualizarConta().catch(() => null);
}
setTimeout(esconderCarregando, 6000); // garantia
iniciar();
