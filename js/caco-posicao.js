// Posição da bolinha do Caco e do painel de chat (funções puras, testáveis).
// Bolinha estilo AssistiveTouch: arrasta pra onde quiser e, ao soltar,
// gruda na borda lateral mais próxima. O painel abre ancorado nela,
// do lado que couber, sem sair da tela.

export const MARGEM = 10;

const limitar = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));

/** Mantém a bolinha inteira dentro da tela. */
export function limitarBolinha(x, y, vw, vh, tam, margem = MARGEM) {
  return {
    x: limitar(x, margem, vw - tam - margem),
    y: limitar(y, margem, vh - tam - margem),
  };
}

/** Ao soltar, gruda na borda lateral mais próxima (esquerda ou direita). */
export function grudarBorda(x, y, vw, vh, tam, margem = MARGEM) {
  const lado = x + tam / 2 <= vw / 2 ? "esquerda" : "direita";
  const alvoX = lado === "esquerda" ? margem : vw - tam - margem;
  const pos = limitarBolinha(alvoX, y, vw, vh, tam, margem);
  return { ...pos, lado };
}

/**
 * Onde o painel abre, ancorado na bolinha:
 * - horizontal: alinhado ao lado da bolinha, sem vazar da tela;
 * - vertical: acima dela se couber bem, senão abaixo; altura se adapta
 *   ao espaço disponível (nunca ocupa a tela toda).
 */
export function posicaoPainel(bolinha, painel, vw, vh, margem = MARGEM) {
  const largura = Math.min(painel.largura, vw - margem * 2);
  const centroX = bolinha.x + bolinha.tam / 2;
  const lado = centroX <= vw / 2 ? "esquerda" : "direita";
  const leftBruto = lado === "esquerda"
    ? bolinha.x
    : bolinha.x + bolinha.tam - largura;
  const left = limitar(leftBruto, margem, vw - largura - margem);

  const espacoAcima = bolinha.y - margem * 2;
  const espacoAbaixo = vh - (bolinha.y + bolinha.tam) - margem * 2;
  const acima = espacoAcima >= Math.min(painel.alturaMax, 300) || espacoAcima >= espacoAbaixo;
  const disponivel = acima ? espacoAcima : espacoAbaixo;
  const altura = Math.max(220, Math.min(painel.alturaMax, disponivel));
  const top = acima
    ? Math.max(margem, bolinha.y - altura - margem)
    : Math.min(vh - altura - margem, bolinha.y + bolinha.tam + margem);

  return { left, top, largura, altura, lado, vertical: acima ? "acima" : "abaixo" };
}
