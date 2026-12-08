import type { HeartAnimationConfig } from '../types/HeartAnimation';
import { clamp } from '../utils/heartMath';

interface LoveMessageOverlayProps {
  progress: number;
  config: HeartAnimationConfig;
}

export function LoveMessageOverlay({ progress, config }: LoveMessageOverlayProps) {
  const span = Math.max(config.messageEnd - config.messageStart, 0.001);
  const visibility = clamp((progress - config.messageStart) / span, 0, 1);

  if (visibility <= 0) return null;

  // Pequeño desplazamiento hacia arriba al entrar
  const translateY = (1 - visibility) * -12;

  return (
    <div className="love-message-overlay inside-heart">
      <div
        className="love-message-box"
        style={{
          opacity: visibility,
          transform: `translate3d(0, ${translateY}px, 0)`,
        }}
      >
        <span className="love-message-line">UN REGALO</span>
        <span className="love-message-line highlight">PARA TI ♥</span>
      </div>
    </div>
  );
}