// Service worker do Covil Dev: o app abre e estuda sem internet.
//
// Estratégia:
// - Precache versionado do app shell (HTML/CSS/JS), dos dados da trilha
//   e dos assets essenciais (caras, acessórios, ícones do menu).
// - Navegação: rede primeiro (HTML novo quando há internet), cache
//   como reserva offline.
// - JS/CSS/dados: stale-while-revalidate — abre na hora do cache e
//   busca a versão nova em segundo plano pra próxima abertura.
// - URL versionada (?v=...) sem entrada exata no cache: rede primeiro,
//   porque o ?v= novo existe justamente pra pegar a versão nova; a
//   entrada sem query do precache só entra como reserva offline.
// - Imagens/ícones: cache primeiro (são arte, mudam pouco).
// - NUNCA cacheia API/conta (/api/*), requisição não-GET, outro domínio
//   nem o bundle do Doom (assets/doom-shareware.jsdos, ~2 MB sob demanda).
//
// Atualização segura: uma versão nova NÃO assume sozinha no meio do
// estudo. Ela espera; js/offline.js avisa a interface (evento
// "covil:atualizacao-disponivel") e só manda aplicar (mensagem
// {tipo:"ATUALIZAR_AGORA"} -> skipWaiting) quando a pessoa aceita.
// Ao publicar mudança em arquivo precacheado, suba a VERSAO abaixo.

const VERSAO = "v9-20261218";
const CACHE = `covil-dev-${VERSAO}`;

const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./js/app.js",
  "./js/atividade.js",
  "./js/banco-tce.js",
  "./js/banco-tce-extra.js",
  "./js/banco-tce-extra2.js",
  "./js/explicacoes.js",
  "./js/recursos-especificos.js",
  "./js/caco-posicao.js",
  "./js/caco.js",
  "./js/conta.js",
  "./js/dados.js",
  "./js/definicoes-base.js",
  "./js/definicoes-faculdade-tce.js",
  "./js/estado.js",
  "./js/exercicios.js",
  "./js/flashcards.js",
  "./js/jogo.js",
  "./js/offline.js",
  "./js/banco-conceitos.js",
  "./js/simulado-tce.js",
  "./js/rota.js",
  "./js/recursos.js",
  "./js/pratica.js",
  "./js/sons.js",
  "./data/base-2026.json",
  "./data/faculdade-2027.json",
  "./data/tce-go-2026.json",
  "./data/exercicios.json",
  "./assets/caco.png",
  "./assets/icone-180.png",
  "./assets/icone-192.png",
  "./assets/icone-512.png",
  "./assets/icone-maskable-512.png",
  "./assets/tijolo-pixel.svg",
  "./assets/ceu-pixel.svg",
  "./assets/fundo-pixel.svg",
  "./assets/caras/acessorios.png",
  "./assets/caras/apaixonado.png",
  "./assets/caras/cansado.png",
  "./assets/caras/cavaleiro.png",
  "./assets/caras/comemorando.png",
  "./assets/caras/coroa.png",
  "./assets/caras/dormindo.png",
  "./assets/caras/feliz.png",
  "./assets/caras/lendo.png",
  "./assets/caras/mago.png",
  "./assets/caras/pensando.png",
  "./assets/caras/surpreso.png",
  "./assets/acessorios/capacete.png",
  "./assets/acessorios/coroa.png",
  "./assets/acessorios/mago.png",
  "./assets/icones/configuracoes-engrenagem.svg",
  "./assets/icones/conquistas-trofeu.svg",
  "./assets/icones/estudos-livro.svg",
  "./assets/icones/flashcards.svg",
  "./assets/icones/inicio-castelo.svg",
  "./assets/icones/perfil-caco.svg",
  "./assets/icones/pratica-codigo.svg",
];

self.addEventListener("install", (evento) => {
  // Sem skipWaiting aqui de propósito: ver "atualização segura" acima.
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes
      .filter((nome) => nome.startsWith("covil-dev-") && nome !== CACHE)
      .map((nome) => caches.delete(nome)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (evento) => {
  if (evento.data?.tipo === "ATUALIZAR_AGORA") self.skipWaiting();
});

function naoCachear(url) {
  return url.pathname.includes("/api/")
    || url.pathname.endsWith(".jsdos");
}

async function guardar(request, resposta) {
  if (!resposta?.ok || resposta.type !== "basic") return resposta;
  const cache = await caches.open(CACHE);
  await cache.put(request, resposta.clone());
  return resposta;
}

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // CDN/fontes: rede normal
  if (naoCachear(url)) return; // API/conta e Doom: nunca passam pelo cache

  if (request.mode === "navigate") {
    evento.respondWith((async () => {
      try {
        return await guardar(request, await fetch(request));
      } catch {
        // Só o cache desta versão: o precache de uma atualização ainda
        // esperando não pode vazar pra página antiga (HTML/JS misturados).
        const cache = await caches.open(CACHE);
        return (await cache.match("./index.html", { ignoreSearch: true }))
          ?? Response.error();
      }
    })());
    return;
  }

  const ehImagem = request.destination === "image"
    || /\.(png|jpe?g|gif|svg|webp|ico)$/.test(url.pathname);
  evento.respondWith((async () => {
    // Só o cache desta versão (ver navegação acima).
    const cache = await caches.open(CACHE);
    const exato = await cache.match(request);
    if (ehImagem && exato) return exato;
    const daRede = fetch(request)
      .then((resposta) => guardar(request, resposta))
      .catch(() => null);
    if (exato) {
      evento.waitUntil(daRede); // revalida em segundo plano
      return exato;
    }
    // Sem entrada exata (ex.: app.js?v=novo contra o precache sem query):
    // rede primeiro pra o ?v= valer; offline, cai pra entrada sem query.
    const resposta = await daRede;
    if (resposta) return resposta;
    return (await cache.match(request, { ignoreSearch: true }))
      ?? Response.error();
  })());
});
