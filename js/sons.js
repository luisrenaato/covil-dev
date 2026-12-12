// Sons do Covil via WebAudio: nenhum arquivo de áudio, tudo sintetizado.
// Clique "pique" estilo seleção de inventário, acerto, erro e concluir.
const CHAVE = "covil-som";
let ctx = null;
let ativo = true;
let silencioFoco = false;
export function definirSilencioFoco(ligado) { silencioFoco = Boolean(ligado); }
try { ativo = localStorage.getItem(CHAVE) !== "off"; } catch { ativo = true; }

export function somAtivo() { return ativo; }
export function alternarSom() {
  ativo = !ativo;
  try { localStorage.setItem(CHAVE, ativo ? "on" : "off"); } catch { /* sem storage */ }
  if (ativo) tocarSom("selecionar");
  return ativo;
}

function contexto() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tom(freq, dur, { tipo = "square", atraso = 0, volume = 0.06, deslizaPara = null } = {}) {
  const ac = contexto(); if (!ac) return;
  const t0 = ac.currentTime + atraso;
  const osc = ac.createOscillator();
  const ganho = ac.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, t0);
  if (deslizaPara) osc.frequency.exponentialRampToValueAtTime(deslizaPara, t0 + dur);
  ganho.gain.setValueAtTime(volume, t0);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(ganho).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

// Tick curto de madeira/pedra: ruído filtrado bem rápido, o "pique".
function pique(atraso = 0, volume = 0.12) {
  const ac = contexto(); if (!ac) return;
  const t0 = ac.currentTime + atraso;
  const dur = 0.045;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = (Math.random() * 2 - 1) * (1 - i / dados.length);
  const fonte = ac.createBufferSource(); fonte.buffer = buffer;
  const filtro = ac.createBiquadFilter(); filtro.type = "bandpass"; filtro.frequency.value = 1800; filtro.Q.value = 1.2;
  const ganho = ac.createGain();
  ganho.gain.setValueAtTime(volume, t0);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  fonte.connect(filtro).connect(ganho).connect(ac.destination);
  fonte.start(t0);
}

export function tocarSom(tipo = "clique") {
  if (!ativo || silencioFoco) return;
  try {
    switch (tipo) {
      case "selecionar": // selecionar no menu/inventário: pique + blip curto
        pique(0, 0.14); tom(880, 0.06, { atraso: 0.01, volume: 0.045, deslizaPara: 620 });
        break;
      case "abrir":
        pique(0, 0.1); tom(620, 0.09, { tipo: "triangle", volume: 0.06, deslizaPara: 920 });
        break;
      case "fechar":
        pique(0, 0.1); tom(760, 0.09, { tipo: "triangle", volume: 0.05, deslizaPara: 440 });
        break;
      case "acerto":
        tom(659, 0.1, { tipo: "triangle", volume: 0.08 });
        tom(988, 0.16, { tipo: "triangle", atraso: 0.09, volume: 0.08 });
        break;
      case "erro":
        tom(196, 0.2, { tipo: "sawtooth", volume: 0.05, deslizaPara: 130 });
        break;
      case "concluir": // fanfarra curtinha de fase limpa
        [523, 659, 784, 1047].forEach((f, i) =>
          tom(f, 0.16, { tipo: "triangle", atraso: i * 0.1, volume: 0.085 }));
        pique(0.4, 0.1);
        break;
      default: // clique comum de botão
        pique(0, 0.11); tom(740, 0.045, { volume: 0.035, deslizaPara: 540 });
    }
  } catch { /* áudio indisponível: segue sem som */ }
}
