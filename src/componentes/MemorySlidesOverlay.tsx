import { clamp } from '../utils/heartMath';

export interface MemoryItem {
  id: string;
  src: string;
  caption?: string;
  fromLeftToRight?: boolean;
}

interface MemorySlidesOverlayProps {
  progress: number;
  memories: MemoryItem[];
  startProgress?: number;
  endProgress?: number;
  maxOpacity?: number;
}

export function MemorySlidesOverlay({
  progress,
  memories,
  startProgress = 0.2,
  endProgress = 0.72,
  maxOpacity = 0.68,
}: MemorySlidesOverlayProps) {
  if (memories.length === 0) return null;
  if (progress < startProgress || progress > endProgress) return null;

  const totalSpan = Math.max(endProgress - startProgress, 0.001);
  const overall = clamp((progress - startProgress) / totalSpan, 0, 1);

  const slotSize = 1 / memories.length;
  const activeIndex = Math.min(
    Math.floor(overall / slotSize),
    memories.length - 1
  );
  const localT = clamp((overall - activeIndex * slotSize) / slotSize, 0, 1);

  const memory = memories[activeIndex];
  const leftToRight = memory.fromLeftToRight ?? activeIndex % 2 === 0;

  const fadeIn = clamp(localT / 0.22, 0, 1);
  const fadeOut = clamp((1 - localT) / 0.22, 0, 1);
  const opacity = Math.min(fadeIn, fadeOut) * maxOpacity;

  if (opacity <= 0.01) return null;

  const startX = leftToRight ? -26 : 26;
  const endX = leftToRight ? 26 : -26;
  const translateXvw = startX + (endX - startX) * localT;

  const translateYvh = Math.sin(localT * Math.PI) * -3;
  const tiltDeg = (leftToRight ? -1 : 1) * (4 - localT * 8);

  return (
    <div className="memory-slides-layer" aria-hidden="true">
      <figure
        key={memory.id}
        className="memory-card"
        style={{
          opacity,
          transform: `translate3d(${translateXvw}vw, ${translateYvh}vh, 0) rotate(${tiltDeg}deg)`,
        }}
      >
        <img
          src={memory.src}
          alt={memory.caption ?? `Recuerdo ${activeIndex + 1}`}
          className="memory-card-img"
          loading="lazy"
        />
        {memory.caption && (
          <figcaption className="memory-card-caption">
            {memory.caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
}