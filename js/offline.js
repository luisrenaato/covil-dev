// Registro do service worker (offline). Integração: importar este
// módulo no app.js já registra sozinho —
//   import "./offline.js?v=...";
// ou chamar registrarOffline() na mão. Sem suporte/sem contexto seguro
// (file://, navegador antigo), ele simplesmente não faz nada: o app
// segue funcionando online como sempre.
//
// Atualização segura: quando uma versão nova termina de instalar e já
// existe uma controlando a página, disparamos o evento
// "covil:atualizacao-disponivel" no window para a interface avisar a
// pessoa. Nada recarrega sozinho no meio do estudo; aplicarAtualizacao()
// (chamada a partir de um botão, por exemplo) manda a versão nova
// assumir e recarrega uma única vez.

let registro = null;
let recarregarAoAssumir = false;

export async function registrarOffline() {
  if (registro) return registro;
  if (!("serviceWorker" in navigator)) return null;
  try {
    // Caminho relativo a este arquivo: funciona na raiz e em subpasta
    // (GitHub Pages serve em /covil-dev/).
    const url = new URL("../service-worker.js", import.meta.url);
    registro = await navigator.serviceWorker.register(url);
  } catch (erro) {
    console.warn("Covil Dev: offline não registrado.", erro);
    return null;
  }
  if (registro.waiting && navigator.serviceWorker.controller) {
    window.dispatchEvent(new CustomEvent("covil:atualizacao-disponivel"));
  }
  registro.addEventListener("updatefound", () => {
    const novo = registro.installing;
    if (!novo) return;
    novo.addEventListener("statechange", () => {
      // "installed" com um controlador atual = atualização esperando,
      // não a primeira instalação.
      if (novo.state === "installed" && navigator.serviceWorker.controller) {
        window.dispatchEvent(new CustomEvent("covil:atualizacao-disponivel"));
      }
    });
  });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (recarregarAoAssumir) window.location.reload();
  });
  return registro;
}

/** Aplica a atualização esperando (se houver) e recarrega ao assumir. */
export function aplicarAtualizacao() {
  const esperando = registro?.waiting;
  if (!esperando) return false;
  recarregarAoAssumir = true;
  esperando.postMessage({ tipo: "ATUALIZAR_AGORA" });
  return true;
}

// Auto-registro ao importar, depois que a página carregou (não compete
// com a abertura do app).
if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  if (document.readyState === "complete") registrarOffline();
  else window.addEventListener("load", registrarOffline, { once: true });
}
