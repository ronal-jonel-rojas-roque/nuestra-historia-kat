interface ExperienceInviteCalloutProps {
  visible: boolean;
  onPressHere: () => void;
}

export function ExperienceInviteCallout({
  visible,
  onPressHere,
}: ExperienceInviteCalloutProps) {
  if (!visible) return null;

  return (
    <aside
      className="experience-invite-callout"
      role="dialog"
      aria-label="Invitación a la experiencia"
    >
      <div className="experience-invite-card">
        <p className="experience-invite-text">
          ¿Quieres vivir una experiencia que creé para ti?
        </p>
        <button
          type="button"
          className="experience-invite-inline-btn"
          onClick={onPressHere}
        >
          Si es así, presiona aquí
        </button>
      </div>

      {/* Flecha animada que apunta hacia el botón "Comencemos" */}
      <div className="experience-invite-arrow" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none">
          <path
            d="M14 10C14 25 22 33 36 35"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M29 28L37 35.2L28.5 41.5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </aside>
  );
}