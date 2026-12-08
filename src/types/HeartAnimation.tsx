export interface TrailPoint {
  x: number;
  y: number;
}

export interface HeartParticle {
  id: number;
  initialX: number;
  initialY: number;
  depth: number;
  targetX: number;
  targetY: number;
  angleOffset: number;
  spiralTurns: number;
  staggerDelay: number;
  baseSize: number;
  colorIndex: number;
  twinklePhase: number;
  twinkleSpeed: number;
  x: number;
  y: number;
  trail: TrailPoint[];
}

export interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
  gravity: number;
  sparklePhase: number;
}

export interface StageDimensions {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  heartScale: number;
}

export interface HeartAnimationConfig {
  particleCount: number;
  outlineRatio: number;
  minDepth: number;
  maxDepth: number;
  minParticleSize: number;
  maxParticleSize: number;
  maxTrailLength: number;
  palette: string[];
  // Tiempos clave
  parallaxEnd: number;
  convergeStart: number;
  convergeEnd: number;
  messageStart: number;
  messageEnd: number;
  giftAppearStart: number;
  giftOpenStart: number;
}

export const DEFAULT_HEART_CONFIG: HeartAnimationConfig = {
  particleCount: 1200,
  outlineRatio: 0.35,
  minDepth: 0.45,
  maxDepth: 1.55,
  minParticleSize: 8.5,
  maxParticleSize: 17.5,
  maxTrailLength: 14,
  palette: [
    '#ff2a85', // rosa neón
    '#ff66c4', // fucsia
    '#2ecc71', // violeta
    '#4da6ff', // azul eléctrico
    '#5ce1e6', // cian
    '#ffffff', // destello
    '#ffd700', // oro neón para fuegos artificiales
  ],
  parallaxEnd: 0.18,
  convergeStart: 0.16,
  convergeEnd: 0.72,
  messageStart: 0.74,
  messageEnd: 0.85,
  giftAppearStart: 0.85,
  giftOpenStart: 0.93,
};