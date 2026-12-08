import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import primerRecuerdo from './assets/primerrecuerdo.webp';
import lasRisas from './assets/lasrisas.webp';
import diaEspecial from './assets/diaespecial.webp';
import detalles from './assets/detalles.webp';
import recuerdos from './assets/recuerdos.webp';

import { HeartParticleCanvas } from './componentes/HeartParticleCanvas';
import { LoveMessageOverlay } from './componentes/LoveMessageOverlay';
import { ScrollTimelineStage } from './componentes/ScrollTimelineStage';
import { ExperienceInviteCallout } from './componentes/ExperienceInviteCallout';
import { WelcomeBanner } from './componentes/WelcomeBanner';
import { EmotionalNoteModal } from './componentes/EmotionalNoteModal';
import { MemorySlidesOverlay, type MemoryItem } from './componentes/MemorySlidesOverlay';
import { DEFAULT_HEART_CONFIG, type HeartAnimationConfig } from './types/HeartAnimation';
import { clamp } from './utils/heartMath';
import { syncMemoryPreload } from './utils/memoryPreloader';
import { getPerformanceProfile } from './utils/performanceProfile';
import './styles/animation.css';

export function App() {
  const config: HeartAnimationConfig = DEFAULT_HEART_CONFIG;

  const [targetProgress, setTargetProgress] = useState<number>(0);
  const [smoothProgress, setSmoothProgress] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState<boolean>(true);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef<number>(0);
  const smoothProgressRef = useRef<number>(0);
  const isPageHiddenRef = useRef<boolean>(false);

  const profile = useMemo(() => getPerformanceProfile(), []);

  useEffect(() => {
    targetProgressRef.current = targetProgress;
  }, [targetProgress]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      isPageHiddenRef.current = document.hidden;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const memories = useMemo<MemoryItem[]>(
    () => [
      {
        id: 'mem-1',
        src: primerRecuerdo,
        caption: 'Compartiendo mundo en Green Hell 🎮',
        fromLeftToRight: true,
      },
      {
        id: 'mem-2',
        src: lasRisas,
        caption: '“¿Otra vez durmiendo en el suelo?” 💤😂',
        fromLeftToRight: false,
      },
      {
        id: 'mem-3',
        src: diaEspecial,
        caption: 'Ese día especial de videollamada 💻✨',
        fromLeftToRight: true,
      },
      {
        id: 'mem-4',
        src: detalles,
        caption: 'La pulsera que me diste al vernos y que aún conservo 🖤',
        fromLeftToRight: false,
      },
      {
        id: 'mem-5',
        src: recuerdos,
        caption: 'Plaza del Sol en Huacho, ese día con el bloqueador ☀️😄',
        fromLeftToRight: true,
      },
    ],
    []
  );

  useEffect(() => {
    syncMemoryPreload(
      smoothProgress,
      memories.map((m) => m.src),
      0.2,
      0.72
    );
  }, [smoothProgress, memories]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      if (!isPageHiddenRef.current) {
        const currentSmooth = smoothProgressRef.current;
        const goal = targetProgressRef.current;
        const diff = goal - currentSmooth;

        if (Math.abs(diff) > 0.0004) {
          const factor = 1 - Math.exp(-profile.lerpLambda * dt);
          const nextSmooth = clamp(currentSmooth + diff * factor, 0, 1);
          smoothProgressRef.current = nextSmooth;
          setSmoothProgress(nextSmooth);
        } else if (currentSmooth !== goal) {
          smoothProgressRef.current = goal;
          setSmoothProgress(goal);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [profile.lerpLambda]);

  const handleProgressChange = useCallback((nextProgress: number) => {
    const clamped = clamp(nextProgress, 0, 1);
    targetProgressRef.current = clamped;
    setTargetProgress(clamped);
    if (clamped > 0.01) {
      setShowWelcomeBanner(false);
      setHasStarted(true);
    }
  }, []);

  const handleScrollProgressChange = useCallback((nextProgress: number) => {
    const clamped = clamp(nextProgress, 0, 1);
    setShowWelcomeBanner(false);
    setAutoPlay(false);
    targetProgressRef.current = clamped;
    setTargetProgress(clamped);
    if (clamped > 0.01) {
      setHasStarted(true);
    }
  }, []);

  const startExperience = useCallback(() => {
    setShowWelcomeBanner(false);
    setHasStarted(true);
    if (targetProgressRef.current >= 0.99 && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
      targetProgressRef.current = 0;
      smoothProgressRef.current = 0;
      setTargetProgress(0);
      setSmoothProgress(0);
    }
    setAutoPlay(true);
  }, []);

  const handleToggleStart = useCallback(() => {
    if (!hasStarted) {
      startExperience();
      return;
    }

    setAutoPlay((prev) => {
      const next = !prev;
      if (next && targetProgressRef.current >= 0.99) {
        targetProgressRef.current = 0;
        smoothProgressRef.current = 0;
        setTargetProgress(0);
        setSmoothProgress(0);
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = 0;
        }
      }
      return next;
    });
  }, [hasStarted, startExperience]);

  const showInvite =
    !showWelcomeBanner && !hasStarted && !autoPlay && smoothProgress < 0.02;

  return (
    <main className="heart-stage-root">
      <HeartParticleCanvas progress={smoothProgress} config={config} />

      <MemorySlidesOverlay
        progress={smoothProgress}
        memories={memories}
        startProgress={0.2}
        endProgress={0.72}
        maxOpacity={0.68}
      />

      <LoveMessageOverlay progress={smoothProgress} config={config} />

      <ScrollTimelineStage
        containerRef={scrollContainerRef}
        progress={targetProgress}
        autoPlay={autoPlay}
        onScrollProgress={handleScrollProgressChange}
        onAutoStepProgress={handleProgressChange}
        onAutoComplete={() => setAutoPlay(false)}
      />

      <WelcomeBanner
        visible={showWelcomeBanner}
        recipientName="NOMBRE"
        onContinueToInvite={() => setShowWelcomeBanner(false)}
      />

      {!showWelcomeBanner && (
        <div className="experience-launcher-zone">
          <ExperienceInviteCallout
            visible={showInvite}
            onPressHere={startExperience}
          />

          <button
            type="button"
            className="experience-start-btn"
            onClick={handleToggleStart}
          >
            {!hasStarted
              ? 'Comencemos'
              : autoPlay
                ? 'Pausar'
                : smoothProgress >= 0.99
                  ? 'Volver a ver'
                  : 'Continuar'}
          </button>
        </div>
      )}

      <EmotionalNoteModal
        progress={smoothProgress}
        appearAt={0.96}
      />
    </main>
  );
}

export default App;