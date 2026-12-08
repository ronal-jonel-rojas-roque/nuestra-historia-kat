export interface PerformanceProfile {
  particleScale: number;
  maxDpr: number;
  lerpLambda: number;
}

export function getPerformanceProfile(): PerformanceProfile {
  if (typeof window === 'undefined') {
    return { particleScale: 0.85, maxDpr: 1.5, lerpLambda: 11 };
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const isSmallScreen = window.innerWidth < 768;

  if (cores <= 4 || memory <= 4 || isSmallScreen) {
    return {
      particleScale: 0.58,
      maxDpr: 1.25,
      lerpLambda: 12,
    };
  }

  return {
    particleScale: 0.85,
    maxDpr: 1.5,
    lerpLambda: 11,
  };
}