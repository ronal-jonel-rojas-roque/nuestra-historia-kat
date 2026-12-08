import { useEffect, useRef } from 'react';
import {
  type HeartAnimationConfig,
  type HeartParticle,
  type StageDimensions,
  type FireworkParticle,
} from '../types/HeartAnimation';
import {
  clamp,
  computeParallaxPosition,
  computeSpiralCometPosition,
  getHeartPoint,
} from '../utils/heartMath';
import { createHeartSpriteCache } from '../utils/heartSpriteCache';

interface HeartParticleCanvasProps {
  progress: number;
  config: HeartAnimationConfig;
}

function buildStageDimensions(width: number, height: number): StageDimensions {
  const minDim = Math.min(width, height);
  return {
    width,
    height,
    centerX: width / 2,
    centerY: height * 0.44,
    heartScale: minDim / 41,
  };
}

function createParticles(
  config: HeartAnimationConfig,
  stage: StageDimensions
): HeartParticle[] {
  const {
    particleCount,
    outlineRatio,
    minDepth,
    maxDepth,
    minParticleSize,
    maxParticleSize,
    palette,
  } = config;

  const outlineCount = Math.floor(particleCount * outlineRatio);

  return Array.from({ length: particleCount }, (_, id) => {
    const isOutline = id < outlineCount;

    const t = isOutline
      ? Math.PI + (id / Math.max(outlineCount, 1)) * Math.PI * 2
      : Math.random() * Math.PI * 2;

    const fillFactor = isOutline
      ? 1
      : 0.14 + 0.86 * Math.pow(Math.random(), 0.45);

    const target = getHeartPoint(
      t,
      stage.heartScale * fillFactor,
      stage.centerX,
      stage.centerY
    );

    const depth = minDepth + Math.random() * (maxDepth - minDepth);
    const initialX = Math.random() * stage.width;
    const initialY = Math.random() * stage.height;

    const baseSize =
      minParticleSize +
      Math.random() * (maxParticleSize - minParticleSize) * (isOutline ? 1.05 : 0.92);

    return {
      id,
      initialX,
      initialY,
      depth,
      targetX: target.x,
      targetY: target.y,
      angleOffset: Math.atan2(initialY - stage.centerY, initialX - stage.centerX),
      spiralTurns: (1.15 + Math.random() * 0.95) * Math.PI * 2,
      staggerDelay: id / Math.max(particleCount, 1),
      baseSize,
      colorIndex: Math.floor(Math.random() * (palette.length - 1)), // reservamos el oro para fuegos
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.005 + Math.random() * 0.004,
      x: initialX,
      y: initialY,
      trail: [],
    };
  });
}

function spawnFireworkBurst(
  x: number,
  y: number,
  colorPalette: string[]
): FireworkParticle[] {
  const count = 45 + Math.floor(Math.random() * 30);
  const particles: FireworkParticle[] = [];

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 5.2;
    const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 1.5,
      vy: Math.sin(angle) * speed - (1.5 + Math.random() * 3), // empuje inicial hacia arriba
      color,
      size: 2.2 + Math.random() * 3.2,
      alpha: 1.0,
      decay: 0.015 + Math.random() * 0.022,
      gravity: 0.09 + Math.random() * 0.06,
      sparklePhase: Math.random() * Math.PI * 2,
    });
  }

  return particles;
}

export function HeartParticleCanvas({ progress, config }: HeartParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetProgressRef = useRef<number>(progress);
  const smoothProgressRef = useRef<number>(progress);

  // Guardamos fuegos artificiales activos
  const fireworksRef = useRef<FireworkParticle[]>([]);
  const hasBurstRef = useRef(false);

  const rimTrailsRef = useRef<Array<Array<{ x: number; y: number }>>>([[], []]);
  // eslint-disable-next-line react-hooks/refs
  targetProgressRef.current = progress;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const spriteCache = createHeartSpriteCache(config.palette, 56);
    let stage = buildStageDimensions(window.innerWidth, window.innerHeight);
    let particles = createParticles(config, stage);

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stage = buildStageDimensions(width, height);
      particles = createParticles(config, stage);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    let rafId = 0;

    const render = (now: number) => {
      smoothProgressRef.current +=
        (targetProgressRef.current - smoothProgressRef.current) * 0.09;
      const p = clamp(smoothProgressRef.current, 0, 1);

      const { width, height, centerX, centerY } = stage;
      const minViewportDim = Math.min(width, height);

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'lighter';

      // 1. DIBUJAR CORAZÓN DE PARTICULAS
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];

        const parallax = computeParallaxPosition(
          pt.initialX,
          pt.initialY,
          pt.depth,
          p,
          now,
          pt.twinklePhase,
          centerX,
          centerY,
          config.parallaxEnd
        );

        const spiral = computeSpiralCometPosition({
          fromX: parallax.x,
          fromY: parallax.y,
          targetX: pt.targetX,
          targetY: pt.targetY,
          depth: pt.depth,
          angleOffset: pt.angleOffset,
          spiralTurns: pt.spiralTurns,
          staggerDelay: pt.staggerDelay,
          progress: p,
          timeMs: now,
          twinklePhase: pt.twinklePhase,
          centerX,
          centerY,
          minViewportDim,
          convergeStart: config.convergeStart,
          convergeEnd: config.convergeEnd,
        });

        pt.x = spiral.x;
        pt.y = spiral.y;

        pt.trail.push({ x: pt.x, y: pt.y });
        const activeTrailLength =
          spiral.convergeProgress > 0.01 && spiral.convergeProgress < 0.98
            ? config.maxTrailLength
            : 3;

        while (pt.trail.length > activeTrailLength) {
          pt.trail.shift();
        }

        if (
          pt.trail.length > 2 &&
          spiral.convergeProgress > 0.01 &&
          spiral.convergeProgress < 0.98
        ) {
          const cometColor = config.palette[pt.colorIndex];
          ctx.strokeStyle = cometColor;
          ctx.lineCap = 'round';

          for (let k = 1; k < pt.trail.length; k++) {
            const ratio = k / pt.trail.length;
            ctx.beginPath();
            ctx.moveTo(pt.trail[k - 1].x, pt.trail[k - 1].y);
            ctx.lineTo(pt.trail[k].x, pt.trail[k].y);
            ctx.globalAlpha = ratio * 0.52 * Math.max(spiral.vortexIntensity, 0.35);
            ctx.lineWidth = Math.max(0.5, ratio * pt.baseSize * 0.32);
            ctx.stroke();
          }
        }

        const twinkle =
          0.62 + 0.38 * Math.sin(now * pt.twinkleSpeed + pt.twinklePhase);
        const proximityScale =
          0.68 +
          0.42 *
          clamp(p * 2.1 + 0.25, 0, 1) *
          (0.65 + 0.35 * pt.depth);

        const drawSize =
          pt.baseSize * proximityScale * (0.9 + 0.2 * twinkle);

        const sprite = spriteCache.sprites[pt.colorIndex];
        if (sprite) {
          ctx.globalAlpha = twinkle;
          ctx.drawImage(
            sprite,
            pt.x - drawSize / 2,
            pt.y - drawSize / 2,
            drawSize,
            drawSize
          );
        }
      }
      // 1B. FUEGOS ARTIFICIALES RECORRIENDO EL CONTORNO DEL CORAZÓN GRANDE (ligero: solo 2 guías)
      const rimActive = p >= 0.68;
      const rimFade = clamp((p - 0.68) / 0.14, 0, 1);

      for (let rIdx = 0; rIdx < rimTrailsRef.current.length; rIdx++) {
        const trail = rimTrailsRef.current[rIdx];

        if (!rimActive) {
          if (trail.length > 0) trail.shift();
          continue;
        }

        // Dos chispas desfasadas 180° recorriendo el borde exterior del corazón grande
        const speedFactor = 0.00135;
        const phaseShift = rIdx * Math.PI;
        const tRim = (now * speedFactor + phaseShift) % (Math.PI * 2);

        const rimPt = getHeartPoint(
          tRim,
          stage.heartScale * 1.03,
          centerX,
          centerY
        );

        trail.push({ x: rimPt.x, y: rimPt.y });
        while (trail.length > 7) {
          trail.shift();
        }

        const sparkColor = rIdx === 0 ? '#ff66c4' : '#5ce1e6';

        // Estela de fuego artificial a lo largo del contorno
        if (trail.length > 1) {
          ctx.strokeStyle = sparkColor;
          ctx.lineCap = 'round';
          for (let k = 1; k < trail.length; k++) {
            const ratio = k / trail.length;
            ctx.beginPath();
            ctx.moveTo(trail[k - 1].x, trail[k - 1].y);
            ctx.lineTo(trail[k].x, trail[k].y);
            ctx.globalAlpha = ratio * 0.65 * rimFade;
            ctx.lineWidth = Math.max(1, ratio * 4.2);
            ctx.stroke();
          }
        }

        // Cabeza brillante + destello en cruz de 4 puntas
        const head = trail[trail.length - 1] ?? rimPt;
        const pulse = 0.8 + 0.25 * Math.sin(now * 0.015 + rIdx);
        const flareRadius = 11 * pulse * rimFade;

        ctx.save();
        ctx.translate(head.x, head.y);
        ctx.globalAlpha = 0.9 * rimFade;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = sparkColor;
        ctx.shadowBlur = 18;

        ctx.beginPath();
        ctx.arc(0, 0, 3.2 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Rayos sutiles de chispa
        ctx.strokeStyle = sparkColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-flareRadius, 0);
        ctx.lineTo(flareRadius, 0);
        ctx.moveTo(0, -flareRadius);
        ctx.lineTo(0, flareRadius);
        ctx.stroke();
        ctx.restore();
      }
      // Posición del regalo: punta inferior del corazón
     // Posición del regalo: punta inferior del corazón
      const giftX = centerX;
      const giftY = centerY + stage.heartScale * 14.5;
      const giftSize = Math.max(52, minViewportDim * 0.082);

      // 2. CONTROL DEL REGALO SÓLIDO Y FUEGOS ARTIFICIALES
      if (p >= config.giftAppearStart) {
        const giftProgress = clamp(
          (p - config.giftAppearStart) /
            (config.giftOpenStart - config.giftAppearStart),
          0,
          1
        );

        const isOpen = p >= config.giftOpenStart;

        // Vibración de anticipación antes de abrirse
        let shakeX = 0;
        let shakeY = 0;
        if (giftProgress > 0.2 && !isOpen) {
          shakeX = Math.sin(now * 0.065) * 3.5 * giftProgress;
          shakeY = Math.cos(now * 0.085) * 2.2 * giftProgress;
        }

        const scale = clamp(giftProgress * 1.12, 0, 1);
        const boxW = giftSize;
        const boxH = giftSize * 0.85;

        // Dibujamos la caja en modo normal ('source-over') para que sea 100% sólida y no translúcida
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.translate(giftX + shakeX, giftY + shakeY);
        ctx.scale(scale, scale);

        // Sombra suave de apoyo
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 12;

        const bodyGrad = ctx.createLinearGradient(-boxW / 2, 0, boxW / 2, boxH);
        bodyGrad.addColorStop(0, '#d91b38');
        bodyGrad.addColorStop(0.55, '#a81028');
        bodyGrad.addColorStop(1, '#6e0717');

        const ribbonGrad = ctx.createLinearGradient(0, -boxH / 2, 0, boxH / 2);
        ribbonGrad.addColorStop(0, '#ffe599');
        ribbonGrad.addColorStop(0.5, '#f4b41a');
        ribbonGrad.addColorStop(1, '#c48300');

        if (!isOpen) {
          // Caja cerrada opaca
          ctx.fillStyle = bodyGrad;
          ctx.fillRect(-boxW / 2, -boxH / 2, boxW, boxH);

          // Borde sutil para dar volumen
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#ff758f';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);

          // Cinta dorada sólida
          ctx.fillStyle = ribbonGrad;
          ctx.fillRect(-boxW * 0.12, -boxH / 2, boxW * 0.24, boxH);
          ctx.fillRect(-boxW / 2, -boxH * 0.11, boxW, boxH * 0.22);

          // Moño navideño sólido
          ctx.strokeStyle = '#ffd166';
          ctx.fillStyle = '#f4b41a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(
            -boxW * 0.16,
            -boxH / 2 - 5,
            boxW * 0.15,
            boxH * 0.11,
            -0.25,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(
            boxW * 0.16,
            -boxH / 2 - 5,
            boxW * 0.15,
            boxH * 0.11,
            0.25,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.stroke();
        } else {
          // Interior oscuro de la caja abierta (da profundidad real)
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#2b030a';
          ctx.fillRect(-boxW / 2, -boxH * 0.25, boxW, boxH * 0.75);

          // Cuerpo frontal sólido de la caja
          ctx.fillStyle = bodyGrad;
          ctx.fillRect(-boxW / 2, -boxH * 0.1, boxW, boxH * 0.6);

          // Cinta vertical frontal
          ctx.fillStyle = ribbonGrad;
          ctx.fillRect(-boxW * 0.12, -boxH * 0.1, boxW * 0.24, boxH * 0.6);

          // Tapa sólida saltando hacia arriba e inclinándose
          const openSpan = clamp((p - config.giftOpenStart) * 14, 0, 1);
          const lidY = -boxH * 0.55 - openSpan * 38;
          const lidAngle = -0.35 * openSpan + Math.sin(now * 0.015) * 0.08 * openSpan;

          ctx.save();
          ctx.translate(0, lidY);
          ctx.rotate(lidAngle);

          ctx.fillStyle = '#e02442';
          ctx.fillRect(-boxW * 0.56, -boxH * 0.14, boxW * 1.12, boxH * 0.24);

          ctx.fillStyle = ribbonGrad;
          ctx.fillRect(-boxW * 0.13, -boxH * 0.14, boxW * 0.26, boxH * 0.24);
          ctx.restore();

          // Destello dorado/navideño en modo aditivo al abrirse
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const burstGlow = ctx.createRadialGradient(
            0,
            -boxH * 0.2,
            2,
            0,
            -boxH * 0.2,
            boxW * 0.95
          );
          burstGlow.addColorStop(0, 'rgba(255, 250, 220, 0.95)');
          burstGlow.addColorStop(0.45, 'rgba(255, 209, 102, 0.5)');
          burstGlow.addColorStop(1, 'rgba(255, 46, 76, 0)');
          ctx.fillStyle = burstGlow;
          ctx.beginPath();
          ctx.arc(0, -boxH * 0.2, boxW * 0.95, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (!hasBurstRef.current) {
            hasBurstRef.current = true;
            fireworksRef.current = [
              ...fireworksRef.current,
              ...spawnFireworkBurst(giftX, giftY - 12, config.palette),
              ...spawnFireworkBurst(giftX - 45, giftY - 25, config.palette),
              ...spawnFireworkBurst(giftX + 45, giftY - 25, config.palette),
            ];
          }
        }

        ctx.restore();
        ctx.globalCompositeOperation = 'lighter';
      } else {
        hasBurstRef.current = false;
      }

      // Si retrocede antes de abrirse, limpia fuegos
      if (p < config.giftOpenStart) {
        fireworksRef.current = [];
        hasBurstRef.current = false;
      }

      // 3. RENDERIZAR Y ACTUALIZAR FUEGOS ARTIFICIALES
      if (fireworksRef.current.length > 0) {
        for (let j = fireworksRef.current.length - 1; j >= 0; j--) {
          const f = fireworksRef.current[j];
          f.x += f.vx;
          f.y += f.vy;
          f.vy += f.gravity;
          f.alpha -= f.decay;

          if (f.alpha <= 0) {
            fireworksRef.current.splice(j, 1);
            continue;
          }

          const twinkle = 0.65 + 0.35 * Math.sin(now * 0.02 + f.sparklePhase);
          ctx.fillStyle = f.color;
          ctx.globalAlpha = f.alpha * twinkle;
          ctx.shadowColor = f.color;
          ctx.shadowBlur = f.size * 2.5;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.size * (0.8 + 0.2 * twinkle), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      spriteCache.dispose();
    };
  }, [config]);

  return (
    <canvas
      ref={canvasRef}
      className="heart-particle-canvas"
      aria-hidden="true"
    />
  );
}