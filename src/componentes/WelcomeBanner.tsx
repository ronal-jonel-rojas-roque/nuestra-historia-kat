interface WelcomeBannerProps {
  visible: boolean;
  recipientName?: string;
  onContinueToInvite: () => void;
}

export function WelcomeBanner({
  visible,
  onContinueToInvite,
}: WelcomeBannerProps) {
  if (!visible) return null;

  return (
    <section
      className="welcome-banner-backdrop"
      aria-label="Bienvenida a la historia"
    >
      <div className="welcome-banner-card">
        <span className="welcome-banner-tag">NUESTRA HISTORIA</span>

        <h1 className="welcome-banner-title">
          HOLA <span className="welcome-banner-name">"KAT"</span>
        </h1>

        <p className="welcome-banner-copy">
          Esto es un recorrido por algo de nuestra historia, algo corta pero
          interesante hasta ahora :D
        </p>

        <p className="welcome-banner-hint">
          Tip: se recomienda verlo en <strong>computadora</strong> y no usar el scroll para mantener la velocidad ideal.
        </p>

        <button
          type="button"
          className="welcome-banner-next-btn"
          onClick={onContinueToInvite}
        >
          Continuar
        </button>
      </div>
    </section>
  );
}