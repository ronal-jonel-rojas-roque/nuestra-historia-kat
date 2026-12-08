import { type RefObject, useEffect, useRef } from 'react';
import { clamp } from '../utils/heartMath';

interface ScrollTimelineStageProps {
  containerRef: RefObject<HTMLDivElement | null>;
  progress: number;
  autoPlay: boolean;
  autoPlayDurationSec?: number;
  onScrollProgress: (nextProgress: number) => void;
  onAutoStepProgress: (nextProgress: number) => void;
  onAutoComplete: () => void;
}

export function ScrollTimelineStage({
  containerRef,
  progress,
  autoPlay,
  autoPlayDurationSec = 11,
  onScrollProgress,
  onAutoStepProgress,
  onAutoComplete,
}: ScrollTimelineStageProps) {
  const lastAutoScrollTopRef = useRef<number | null>(null);
  const progressRef = useRef(progress);
  // eslint-disable-next-line react-hooks/refs
  progressRef.current = progress;

  // Escucha el scroll manual del usuario y lo convierte en progreso (0 -> 1)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleScroll = () => {
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 0) return;

      const currentScrollTop = el.scrollTop;

      // Si este evento proviene del desplazamiento automático reciente, lo ignoramos
      if (
        lastAutoScrollTopRef.current !== null &&
        Math.abs(currentScrollTop - lastAutoScrollTopRef.current) <= 2
      ) {
        return;
      }

      lastAutoScrollTopRef.current = null;
      const nextProgress = clamp(currentScrollTop / maxScroll, 0, 1);
      onScrollProgress(nextProgress);
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', handleScroll);
    };
  }, [containerRef, onScrollProgress]);

  // Avance automático suave cuando autoPlay está activo
  useEffect(() => {
    if (!autoPlay) {
      lastAutoScrollTopRef.current = null;
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dtSec = (now - lastTime) / 1000;
      lastTime = now;

      const delta = dtSec / Math.max(autoPlayDurationSec, 1);
      const next = clamp(progressRef.current + delta, 0, 1);

      const el = containerRef.current;
      if (el) {
        const maxScroll = el.scrollHeight - el.clientHeight;
        if (maxScroll > 0) {
          const targetScrollTop = next * maxScroll;
          lastAutoScrollTopRef.current = targetScrollTop;
          el.scrollTop = targetScrollTop;
        }
      }

      onAutoStepProgress(next);

      if (next >= 1) {
        lastAutoScrollTopRef.current = null;
        onAutoComplete();
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [autoPlay, autoPlayDurationSec, containerRef, onAutoStepProgress, onAutoComplete]);

  return (
    <div
      ref={containerRef}
      className="scroll-timeline-stage"
      aria-hidden="true"
    >
      <div className="scroll-timeline-spacer" />
    </div>
  );
}