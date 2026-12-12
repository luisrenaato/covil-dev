// Fase bônus jogável estilo Doom clássico: mini raycasting original em canvas.
// Desbloqueada ao concluir uma área (ou tudo). Sem arte/mapas oficiais:
// corredor pixelado desenhado em código e alvos cartunescos originais.
const MAPA = [
  "111111111111",
  "100000000001",
  "101110111101",
  "100010000101",
  "101010111001",
  "101000001001",
  "101011101101",
  "100000100001",
  "111010101111",
  "100000000001",
  "100111011001",
  "111111111111",
];
const CORES_PAREDE = ["#6b4a2f", "#7a3b26", "#556b2f", "#8a3324"];

export function temaDoJogo(area="") {
  const a = String(area).toLowerCase();
  if (/fila/.test(a)) return { id:"fila", nome:"FILA (FIFO)", regra:"Atire na frente da fila: quem entrou primeiro sai primeiro.", rotulos:["1º","2º","3º","4º","5º"], ordem:true };
  if (/pilha/.test(a)) return { id:"pilha", nome:"PILHA (LIFO)", regra:"Atire no topo da pilha: o último a entrar sai primeiro.", rotulos:["5º","4º","3º","2º","1º"], ordem:true };
  if (/lógica|logica|algoritmo|condicion/.test(a)) return { id:"logica", nome:"LÓGICA", regra:"Atire só nas condições VERDADEIRAS.", rotulos:["2>1 ✓","3<1","5=5 ✓","0>9","7≠7"], ordem:false, certos:[0,2] };
  if (/busca/.test(a)) return { id:"busca", nome:"BUSCA BINÁRIA", regra:"Ache o alvo 7 cortando o corredor ao meio.", rotulos:["1","3","5","7","9"], ordem:false, certos:[3] };
  if (/ordena/.test(a)) return { id:"ordenacao", nome:"ORDENAÇÃO", regra:"Derrube do menor para o maior.", rotulos:["9","1","7","3","5"], ordem:true, ordemAlvos:[1,3,4,2,0] };
  if (/string|texto/.test(a)) return { id:"strings", nome:"STRINGS", regra:"Derrube as vogais na ordem A E I O U.", rotulos:["E","A","O","I","U"], ordem:true, ordemAlvos:[1,0,3,2,4] };
  return { id:"covil", nome:"COVIL", regra:"Derrote os alvos do covil.", rotulos:["","","","",""], ordem:false };
}
export function criarJogo(canvas, aoAtualizar, tema = temaDoJogo()) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  let jogador, alvos, teclas, rodando, raf, ultimo;
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function reiniciar() {
    jogador = { x: 1.6, y: 1.6, ang: 0.4, vida: 100 };
    alvos = [
      { x: 5.5, y: 1.5 }, { x: 9.5, y: 3.5 }, { x: 2.5, y: 5.5 },
      { x: 8.5, y: 7.5 }, { x: 5.5, y: 9.5 },
    ].map((a, i) => ({ ...a, vivo: true, pulso: Math.random() * 6, rotulo: tema.rotulos[i] ?? "" }));
    teclas = {};
    avisar(`${tema.nome}: ${tema.regra}`);
  }
  function avisar(msg) {
    aoAtualizar?.({ vida: jogador.vida, restantes: alvos.filter((a) => a.vivo).length,
      total: alvos.length, mensagem: msg });
  }
  const parede = (x, y) => (MAPA[Math.floor(y)]?.[Math.floor(x)] ?? "1") === "1";
  function mover(dx, dy) {
    if (!parede(jogador.x + dx * 1.6, jogador.y)) jogador.x += dx;
    if (!parede(jogador.x, jogador.y + dy * 1.6)) jogador.y += dy;
  }
  function atirar() {
    if (!rodando) return;
    // Alvo mais próximo da mira (centro da tela) dentro do cone de tiro.
    let melhor = null;
    for (const a of alvos) {
      if (!a.vivo) continue;
      const dx = a.x - jogador.x, dy = a.y - jogador.y;
      const dist = Math.hypot(dx, dy);
      let dif = Math.atan2(dy, dx) - jogador.ang;
      while (dif > Math.PI) dif -= 2 * Math.PI;
      while (dif < -Math.PI) dif += 2 * Math.PI;
      if (Math.abs(dif) < 0.16 && dist < 8 && (!melhor || dist < melhor.dist))
        melhor = { a, dist };
    }
    if (melhor) {
      const indice = alvos.indexOf(melhor.a);
      const filaOrdem = tema.ordemAlvos ?? alvos.map((_, i) => i);
      const proximoCerto = tema.certos
        ? tema.certos.find((i) => alvos[i].vivo)
        : filaOrdem.find((i) => alvos[i].vivo);
      if ((tema.ordem || tema.certos) && indice !== proximoCerto) {
        jogador.vida = Math.max(10, jogador.vida - 10);
        avisar(tema.id === "fila" ? "Fora da fila! Quem entrou primeiro sai primeiro. -10 HEALTH"
          : tema.id === "pilha" ? "Fora do topo! Na pilha sai o último que entrou. -10 HEALTH"
          : "Alvo errado pra regra da fase. -10 HEALTH");
        desenhar(); return;
      }
      melhor.a.vivo = false;
      const restam = tema.certos ? tema.certos.filter((i) => alvos[i].vivo).length
        : alvos.filter((a) => a.vivo).length;
      avisar(restam ? `Alvo derrotado! Restam ${restam}.` : "FASE CONCLUÍDA! O covil é seu.");
      if (!restam) desenharVitoria();
    } else avisar("Errou. Mira no centro e atira de novo.");
    desenhar();
  }
  function desenharVitoria() {
    // Tela de fase concluída desenhada no próximo frame por cima da cena.
    jogador.venceu = true;
  }
  function desenhar() {
    const W = canvas.width, H = canvas.height;
    // Teto e chão pixelados
    ctx.fillStyle = "#241611"; ctx.fillRect(0, 0, W, H / 2);
    ctx.fillStyle = "#3a2417"; ctx.fillRect(0, H / 2, W, H / 2);
    ctx.fillStyle = "rgba(0,0,0,.25)";
    for (let y = H / 2; y < H; y += 12) ctx.fillRect(0, y, W, 2);
    // Raycasting: uma coluna por raio, paredes com textura de tijolo em código
    const fov = Math.PI / 3, colunas = 120, largura = W / colunas;
    const profundidades = [];
    for (let i = 0; i < colunas; i++) {
      const ang = jogador.ang - fov / 2 + (i / colunas) * fov;
      const passoX = Math.cos(ang), passoY = Math.sin(ang);
      let dist = 0, x = jogador.x, y = jogador.y;
      while (dist < 14 && !parede(x, y)) { x += passoX * 0.02; y += passoY * 0.02; dist += 0.02; }
      const corrigida = dist * Math.cos(ang - jogador.ang);
      profundidades[i] = corrigida;
      const altura = Math.min(H, H / Math.max(corrigida, 0.1));
      const topo = (H - altura) / 2;
      const tom = Math.max(0.25, 1 - corrigida / 9);
      ctx.fillStyle = CORES_PAREDE[(Math.floor(x) + Math.floor(y)) % CORES_PAREDE.length];
      ctx.globalAlpha = tom;
      ctx.fillRect(i * largura, topo, largura + 1, altura);
      ctx.globalAlpha = tom * 0.55; ctx.fillStyle = "#000";
      const tijolo = Math.max(6, altura / 7);
      for (let ty = topo + tijolo; ty < topo + altura; ty += tijolo)
        ctx.fillRect(i * largura, ty, largura + 1, 2);
      ctx.globalAlpha = 1;
    }
    // Alvos cartunescos (bolinha vermelha de um olho, original)
    const ordenados = alvos.filter((a) => a.vivo)
      .map((a) => ({ a, dist: Math.hypot(a.x - jogador.x, a.y - jogador.y) }))
      .sort((p, q) => q.dist - p.dist);
    for (const { a, dist } of ordenados) {
      let dif = Math.atan2(a.y - jogador.y, a.x - jogador.x) - jogador.ang;
      while (dif > Math.PI) dif -= 2 * Math.PI;
      while (dif < -Math.PI) dif += 2 * Math.PI;
      if (Math.abs(dif) > fov / 2 + 0.3) continue;
      const coluna = Math.floor(((dif + fov / 2) / fov) * colunas);
      if (profundidades[Math.max(0, Math.min(colunas - 1, coluna))] < dist - 0.4) continue;
      const telaX = W / 2 + (dif / (fov / 2)) * (W / 2);
      const tam = Math.min(H * 0.85, H / Math.max(dist, 0.4));
      const balanco = reduzido ? 0 : Math.sin(performance.now() / 280 + a.pulso) * tam * 0.03;
      const cy = H / 2 + balanco, r = tam / 2;
      ctx.fillStyle = "#8a1220";
      ctx.beginPath(); ctx.arc(telaX, cy, r, 0, 7); ctx.fill();
      ctx.fillStyle = "#c81e3a";
      ctx.beginPath(); ctx.arc(telaX - r * 0.25, cy - r * 0.3, r * 0.62, 0, 7); ctx.fill();
      // chifrinhos, olho e dentinhos
      ctx.fillStyle = "#e8dcc8";
      for (const lado of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(telaX + lado * r * 0.72, cy - r * 0.62);
        ctx.lineTo(telaX + lado * r * 1.05, cy - r * 1.12);
        ctx.lineTo(telaX + lado * r * 0.38, cy - r * 0.85);
        ctx.fill();
      }
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(telaX, cy - r * 0.28, r * 0.24, 0, 7); ctx.fill();
      ctx.fillStyle = "#2e5b1e";
      ctx.beginPath(); ctx.arc(telaX, cy - r * 0.28, r * 0.11, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff";
      for (let d = -2; d <= 2; d++) {
        const dx = telaX + d * r * 0.3;
        ctx.beginPath();
        ctx.moveTo(dx - r * 0.1, cy + r * 0.34);
        ctx.lineTo(dx + r * 0.1, cy + r * 0.34);
        ctx.lineTo(dx, cy + r * 0.62);
        ctx.fill();
      }
      if (a.rotulo) {
        ctx.fillStyle = "#120b07"; ctx.font = `${Math.max(13, r * 0.42)}px VT323, monospace`;
        ctx.textAlign = "center"; ctx.fillText(a.rotulo, telaX, cy + r * 1.35);
      }
    }
    // Mira + arma pixelada embaixo
    ctx.fillStyle = "#e8dcc8";
    ctx.fillRect(W / 2 - 7, H / 2 - 1, 14, 2); ctx.fillRect(W / 2 - 1, H / 2 - 7, 2, 14);
    ctx.fillStyle = "#4a3421"; ctx.fillRect(W / 2 - 26, H - 62, 52, 62);
    ctx.fillStyle = "#6b4a2f"; ctx.fillRect(W / 2 - 18, H - 84, 36, 30);
    ctx.fillStyle = "#222"; ctx.fillRect(W / 2 - 6, H - 104, 12, 26);
    if (jogador.venceu) {
      ctx.fillStyle = "rgba(0,0,0,.72)"; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center";
      ctx.fillStyle = "#c81e3a"; ctx.font = "28px 'Press Start 2P', monospace";
      ctx.fillText("FASE", W / 2, H / 2 - 34);
      ctx.fillText("CONCLUÍDA!", W / 2, H / 2 + 8);
      ctx.fillStyle = "#e8dcc8"; ctx.font = "22px VT323, monospace";
      ctx.fillText("Todos os alvos derrotados. Rip and tear nos estudos!", W / 2, H / 2 + 48);
    }
  }
  function passo(agora) {
    if (!rodando) return;
    const dt = Math.min(0.05, (agora - ultimo) / 1000 || 0.016);
    ultimo = agora;
    const vel = 2.4 * dt, giro = 2.2 * dt;
    if (teclas.esquerda) jogador.ang -= giro;
    if (teclas.direita) jogador.ang += giro;
    const frente = (teclas.frente ? 1 : 0) - (teclas.tras ? 1 : 0);
    if (frente) mover(Math.cos(jogador.ang) * vel * frente, Math.sin(jogador.ang) * vel * frente);
    desenhar();
    raf = requestAnimationFrame(passo);
  }
  const mapaTecla = { ArrowUp: "frente", w: "frente", ArrowDown: "tras", s: "tras",
    ArrowLeft: "esquerda", a: "esquerda", ArrowRight: "direita", d: "direita" };
  function tecla(e, apertou) {
    if (!rodando) return;
    const acao = mapaTecla[e.key] ?? mapaTecla[e.key?.toLowerCase()];
    if (acao) { teclas[acao] = apertou; e.preventDefault(); }
    if (apertou && e.code === "Space") { atirar(); e.preventDefault(); }
  }
  const aoBaixar = (e) => tecla(e, true), aoSoltar = (e) => tecla(e, false);
  return {
    iniciar() {
      reiniciar(); rodando = true; ultimo = performance.now();
      addEventListener("keydown", aoBaixar); addEventListener("keyup", aoSoltar);
      raf = requestAnimationFrame(passo);
    },
    parar() {
      rodando = false; cancelAnimationFrame(raf);
      removeEventListener("keydown", aoBaixar); removeEventListener("keyup", aoSoltar);
    },
    controle(acao, apertou) {
      if (acao === "atirar") { if (apertou) atirar(); return; }
      teclas[acao] = apertou;
    },
    atirar,
  };
}
