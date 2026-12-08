import type { TrailPoint } from "../types/HeartAnimation";


export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Ecuación clásica del corazón con eje Y invertido para canvas 2D.
 */
export function getHeartPoint(
  t: number,
  scale: number,
  centerX: number,
  centerY: number
): TrailPoint {
  const sinT = Math.sin(t);
  const x = 16 * sinT * sinT * sinT;
  const y = -(
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t)
  );

  return {
    x: centerX + x * scale,
    y: centerY + y * scale,
  };
}

/**
 * Calcula la posición de la micropartícula durante el efecto parallax inicial.
 */
export function computeParallaxPosition(
  initialX: number,
  initialY: number,
  depth: number,
  progress: number,
  timeMs: number,
  twinklePhase: number,
  centerX: number,
  centerY: number,
  parallaxEnd: number
): { x: number; y: number; parallaxFactor: number } {
  const parallaxFactor = clamp(progress / parallaxEnd, 0, 1);
  const zoom = 1 + parallaxFactor * 0.35 * depth;
  const floatY = Math.sin(timeMs * 0.0012 + twinklePhase) * 8 * depth;
  const scrollShiftY = -progress * 110 * depth;

  return {
    x: centerX + (initialX - centerX) * zoom,
    y: centerY + (initialY - centerY) * zoom + floatY + scrollShiftY,
    parallaxFactor,
  };
}

/**
 * Calcula la posición combinando convergencia al corazón + giro en espiral (efecto cometa)
 * + latido sutil cuando ya está formado.
 */
export function computeSpiralCometPosition(params: {
  fromX: number;
  fromY: number;
  targetX: number;
  targetY: number;
  depth: number;
  angleOffset: number;
  spiralTurns: number;
  staggerDelay: number;
  progress: number;
  timeMs: number;
  twinklePhase: number;
  centerX: number;
  centerY: number;
  minViewportDim: number;
  convergeStart: number;
  convergeEnd: number;
}): { x: number; y: number; convergeProgress: number; vortexIntensity: number } {
  const {
    fromX,
    fromY,
    targetX,
    targetY,
    depth,
    angleOffset,
    spiralTurns,
    staggerDelay,
    progress,
    timeMs,
    twinklePhase,
    centerX,
    centerY,
    minViewportDim,
    convergeStart,
    convergeEnd,
  } = params;

  const duration = Math.max(convergeEnd - convergeStart, 0.001);
  const delayedStart = convergeStart + staggerDelay * 0.45;
  const rawProgress = (progress - delayedStart) / duration;
  const convergeProgress = easeInOutCubic(rawProgress);

  // Interpolación base hacia la coordenada del corazón
  const baseX = fromX + (targetX - fromX) * convergeProgress;
  const baseY = fromY + (targetY - fromY) * convergeProgress;

  // Envolvente de espiral: nace en 0, llega al pico a mitad del viaje y vuelve a 0 al asentarse
  const vortexIntensity = Math.sin(Math.PI * convergeProgress);
  const vortexRadius =
    vortexIntensity * minViewportDim * 0.24 * (0.5 + 0.5 * depth);
  const theta = angleOffset + convergeProgress * spiralTurns;

  // Respiración y micro-movimiento cuando el corazón ya está formado
  const settled = clamp((progress - 0.72) / 0.28, 0, 1);
  const pulse = 1 + Math.sin(timeMs * 0.004) * 0.025 * settled;
  const microX = Math.cos(timeMs * 0.0025 + twinklePhase) * 1.8 * settled;
  const microY = Math.sin(timeMs * 0.0025 + twinklePhase) * 1.8 * settled;

  const x =
    centerX + (baseX + Math.cos(theta) * vortexRadius - centerX) * pulse + microX;
  const y =
    centerY + (baseY + Math.sin(theta) * vortexRadius - centerY) * pulse + microY;

  return { x, y, convergeProgress, vortexIntensity };
}