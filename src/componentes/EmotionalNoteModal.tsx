import { useEffect, useState } from 'react';
import { clamp } from '../utils/heartMath';

interface EmotionalNoteModalProps {
  progress: number;
  appearAt?: number;
  title?: string;
  personalNote?: string;
  signature?: string;
  typingSpeedMs?: number;
  bubbleEyText?: string;
  bubbleSubText?: string;
  buttonText?: string;
}

export function EmotionalNoteModal({
  progress,
  appearAt = 0.96,
  title = 'Para ti',
  personalNote = 'Aunque estemos lejos y hoy sean las charlas por redes y los videojuegos los que acortan la distancia, el futuro es incierto y no sé si el tiempo nos mantendrá cerca o si cada quien seguirá su propio camino. Aun así, lo único que le pido al mañana es que te cuide, que no te exijas ni te desgastes de más físicamente. Estés donde estés y pase lo que pase, siempre voy a querer lo mejor para ti.',
  signature = 'Con todo mi cariño ♥',
  typingSpeedMs = 38,
  bubbleEyText = 'Ey,',
  bubbleSubText = 'antes que te vayas',
  buttonText = 'Tócame',
}: EmotionalNoteModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [typedCount, setTypedCount] = useState(0);

  const cleanNote = personalNote.trim();

  useEffect(() => {
    if (!isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTypedCount(0);
      return;
    }

    if (typedCount >= cleanNote.length) {
      return;
    }

    const timer = window.setTimeout(() => {
      setTypedCount((prev) => Math.min(prev + 1, cleanNote.length));
    }, typingSpeedMs);

    return () => window.clearTimeout(timer);
  }, [isOpen, typedCount, cleanNote.length, typingSpeedMs]);

  const visibility = clamp((progress - appearAt) / (1 - appearAt), 0, 1);

  if (visibility <= 0.02) {
    return null;
  }

  const isTypingFinished = typedCount >= cleanNote.length;
  const isTyping = isOpen && !isTypingFinished;

  return (
    <>
      <div
        className="touch-me-callout-wrapper"
        style={{ opacity: visibility }}
      >
        <div className="touch-me-cloud-bubble" role="note">
          <svg
            className="touch-me-cloud-svg"
            viewBox="0 0 260 132"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            preserveAspectRatio="none"
          >
            <path
              d="M44 106 C21 106 10 91 14 72 C9 55 18 37 35 34 C42 16 64 8 83 15 C96 6 118 6 131 15 C148 7 171 13 181 28 C199 24 218 35 221 53 C238 59 245 79 235 95 C228 105 214 108 198 106 L142 106 L132 126 L118 106 Z"
              fill="#eef6ff"
              stroke="#14161f"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
          </svg>

          <span className="touch-me-spark touch-me-spark-left" aria-hidden="true">
            <span></span>
            <span></span>
          </span>
          <span className="touch-me-spark touch-me-spark-right" aria-hidden="true">
            <span></span>
            <span></span>
          </span>

          <div className="touch-me-cloud-content">
            <span className="touch-me-cloud-ey">{bubbleEyText}</span>
            <span className="touch-me-cloud-sub">{bubbleSubText}</span>
          </div>
        </div>

        <button
          type="button"
          className="touch-me-trigger"
          onClick={() => {
            setTypedCount(0);
            setIsOpen(true);
          }}
          aria-label="Tócame para leer un mensaje emotivo"
        >
          <span className="touch-me-icon" aria-hidden="true">
            ✉
          </span>
          <span className="touch-me-label">{buttonText}</span>
        </button>
      </div>

      {isOpen && (
        <div
          className="emotional-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setIsOpen(false)}
        >
          <div
            className="emotional-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="emotional-modal-close"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar ventanita"
            >
              ✕
            </button>

            <span className="emotional-modal-badge">{title}</span>

            {cleanNote && (
              <div className="emotional-modal-personal-wrapper">
                <p
                  className="emotional-modal-personal emotional-modal-ghost"
                  aria-hidden="true"
                >
                  {cleanNote}
                </p>

                <p className="emotional-modal-personal emotional-modal-typed">
                  {cleanNote.slice(0, typedCount)}
                  <span
                    className={`typewriter-cursor ${isTyping ? 'is-typing' : 'is-done'}`}
                    aria-hidden="true"
                  >
                    |
                  </span>
                </p>
              </div>
            )}

            <span
              className={`emotional-modal-signature ${isTypingFinished ? 'is-visible' : 'is-hidden'
                }`}
            >
              {signature}
            </span>
          </div>
        </div>
      )}
    </>
  );
}