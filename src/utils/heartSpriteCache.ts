export interface HeartSpriteCache {
  sprites: HTMLCanvasElement[];
  dispose: () => void;
}

/**
 * Crea un sprite de micropartícula en forma de corazón con brillo neón
 * para un color dado, evitando recalcular rutas vectoriales en cada frame.
 */
function buildHeartSprite(color: string, spriteSize = 56): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = spriteSize;
  canvas.height = spriteSize;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const cx = spriteSize / 2;
  const cy = spriteSize / 2;
  const r = spriteSize * 0.24;

  ctx.save();
  ctx.translate(cx, cy);

  // Halo luminoso de la micropartícula
  ctx.shadowColor = color;
  ctx.shadowBlur = spriteSize * 0.26;
  ctx.fillStyle = color;

  ctx.beginPath();
  ctx.moveTo(0, r * 0.85);
  ctx.bezierCurveTo(-r * 1.4, -r * 0.2, -r * 0.7, -r * 1.35, 0, -r * 0.45);
  ctx.bezierCurveTo(r * 0.7, -r * 1.35, r * 1.4, -r * 0.2, 0, r * 0.85);
  ctx.closePath();
  ctx.fill();

  // Pequeño punto central brillante para dar efecto de luz concentrada
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.arc(0, -r * 0.15, r * 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return canvas;
}

export function createHeartSpriteCache(
  palette: string[],
  spriteSize = 56
): HeartSpriteCache {
  const sprites = palette.map((color) => buildHeartSprite(color, spriteSize));

  const dispose = () => {
    for (const sprite of sprites) {
      sprite.width = 0;
      sprite.height = 0;
    }
  };

  return { sprites, dispose };
}