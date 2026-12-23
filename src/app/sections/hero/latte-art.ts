import { CanvasTexture, SRGBColorSpace } from 'three';

const SIZE = 1024;

/** Desenha a superfície do café: crema dourada e uma roseta de leite, a folha da marca. */
export function createLatteTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  const center = SIZE / 2;

  const crema = ctx.createRadialGradient(center, center, 60, center, center, center);
  crema.addColorStop(0, '#b06c35');
  crema.addColorStop(0.72, '#8f4f22');
  crema.addColorStop(1, '#4a230e');
  ctx.fillStyle = crema;
  ctx.fillRect(0, 0, SIZE, SIZE);

  for (let i = 0; i < 1400; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * center;
    ctx.fillStyle = `rgba(${Math.random() > 0.5 ? '226,170,110' : '80,38,14'},${Math.random() * 0.16})`;
    ctx.beginPath();
    ctx.arc(
      center + Math.cos(angle) * radius,
      center + Math.sin(angle) * radius,
      Math.random() * 6,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  // Camadas alternadas de leite e crema, da base para a ponta, formam os veios da folha.
  const layers = 15;
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1);
    const width = 300 * Math.sin(Math.PI * (0.32 + t * 0.6)) + 10;
    const y = 790 - t * 500;
    ctx.fillStyle = i % 2 ? '#a5622f' : '#f7e8cf';
    leafLobe(ctx, center, y, width, i % 2 ? 92 : 128);
  }

  // O fio final de leite que atravessa a roseta e puxa os veios.
  const stem = ctx.createLinearGradient(0, 180, 0, 860);
  stem.addColorStop(0, '#fbf0dc');
  stem.addColorStop(1, '#f3dfc0');
  ctx.fillStyle = stem;
  ctx.beginPath();
  ctx.moveTo(center, 170);
  ctx.quadraticCurveTo(center + 15, 480, center + 3, 880);
  ctx.quadraticCurveTo(center - 15, 480, center, 170);
  ctx.fill();

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function leafLobe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  halfWidth: number,
  height: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x, y + height * 0.55);
  ctx.bezierCurveTo(
    x + halfWidth * 0.6,
    y + height * 0.5,
    x + halfWidth,
    y,
    x + halfWidth * 0.9,
    y - height * 0.55,
  );
  ctx.bezierCurveTo(
    x + halfWidth * 0.6,
    y - height * 0.1,
    x + halfWidth * 0.2,
    y - height * 0.1,
    x,
    y - height * 0.2,
  );
  ctx.bezierCurveTo(
    x - halfWidth * 0.2,
    y - height * 0.1,
    x - halfWidth * 0.6,
    y - height * 0.1,
    x - halfWidth * 0.9,
    y - height * 0.55,
  );
  ctx.bezierCurveTo(x - halfWidth, y, x - halfWidth * 0.6, y + height * 0.5, x, y + height * 0.55);
  ctx.fill();
}
