'use client';

import {
  useLanguage,
  LANGUAGE_LABELS,
  Language,
  translations,
} from '../../lib/i18n';

interface WelcomeScreenProps {
  onStartNavigation: () => void;
  checkpointName?: string | null;
  lang?: Language;
  onChangeLang?: (lang: Language) => void;
  t?: (typeof translations)['en'];
}

export default function WelcomeScreen({
  onStartNavigation,
  checkpointName,
  lang: propLang,
  onChangeLang,
  t: propT,
}: WelcomeScreenProps) {
  const hook = useLanguage();
  const activeLang = propLang ?? hook.lang;
  const setLang = onChangeLang ?? hook.setLang;
  const t = propT ?? hook.t;

  return (
    <section
      className="welcome-screen"
      aria-labelledby="welcome-main-title"
    >
      <div className="welcome-bg-pattern" aria-hidden="true" />

      <div className="welcome-card">
        {/* Language Switcher */}
        <div className="welcome-lang-row">
          <div className="lang-switcher" role="group" aria-label="Language selector">
            {(['en', 'hi', 'mr'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                className={`lang-pill ${activeLang === code ? 'active' : ''}`}
                onClick={() => setLang(code)}
                aria-pressed={activeLang === code}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            ))}
          </div>
        </div>

        {/* Top College Eyebrow */}
        <div className="welcome-eyebrow">
          <span className="welcome-eyebrow-dot" aria-hidden="true" />
          <span>{t.welcomeHeader}</span>
        </div>

        {/* Clean SCET Mapp SVG Crest / Emblem & Campus Schematic Illustration */}
        <div className="welcome-illustration-wrap" aria-hidden="true">
          <svg
            className="welcome-svg-illustration"
            viewBox="0 0 360 180"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="SCET Mapp emblem and indoor campus schematic"
          >
            <defs>
              <linearGradient id="scet-crest-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#14213d" />
                <stop offset="100%" stopColor="#2563eb" />
              </linearGradient>
              <linearGradient id="scet-route-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>

            {/* Subtle Blueprint Schematic Background */}
            <rect
              x="14"
              y="18"
              width="332"
              height="144"
              rx="18"
              fill="#f8fafc"
              stroke="#dbeafe"
              strokeWidth="1.5"
            />
            <path
              d="M36 52 H130 M36 128 H130 M230 52 H324 M230 128 H324"
              stroke="#e2e8f0"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <rect x="38" y="34" width="38" height="26" rx="5" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.2" />
            <rect x="38" y="118" width="46" height="26" rx="5" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.2" />
            <rect x="276" y="34" width="46" height="26" rx="5" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.2" />
            <rect x="284" y="118" width="38" height="26" rx="5" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.2" />

            {/* Animated Schematic Route Line */}
            <path
              d="M62 131 L115 131 L115 90 L245 90 L245 47 L298 47"
              stroke="url(#scet-route-grad)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="6 5"
              className="welcome-schematic-path"
            />

            {/* Start & Destination Schematic Nodes */}
            <circle cx="62" cy="131" r="6" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
            <circle cx="298" cy="47" r="6" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />

            {/* Central SCET Mapp Crest / Emblem */}
            <g className="welcome-crest-float">
              <circle cx="180" cy="90" r="46" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.5" />
              <path
                d="M180 48 L216 64 V92 C216 114 200 130 180 137 C160 130 144 114 144 92 V64 L180 48 Z"
                fill="url(#scet-crest-grad)"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              {/* Compass / Wayfinding Pin Inside Crest */}
              <path
                d="M180 68 C171.7 68 165 74.7 165 83 C165 93.8 180 111 180 111 C180 111 195 93.8 195 83 C195 74.7 188.3 68 180 68 Z"
                fill="#ffffff"
                fillOpacity="0.96"
              />
              <circle cx="180" cy="83" r="5.5" fill="#2563eb" />
              {/* Subtle Orbiting Waypoint Dots */}
              <circle cx="130" cy="70" r="3.5" fill="#06b6d4" />
              <circle cx="230" cy="110" r="3.5" fill="#2563eb" />
            </g>
          </svg>
        </div>

        {/* Main Title & Subtitle */}
        <div className="welcome-copy">
          <div className="welcome-badge-row">
            <span className="welcome-pill">SCET Campus</span>
            <span className="welcome-pill secondary">Indoor QR Wayfinder</span>
          </div>
          <h1 id="welcome-main-title" className="welcome-title">
            {t.appTitle}
          </h1>
          <p className="welcome-subtitle">
            {t.appSubtitle}
          </p>
          <p className="welcome-description">
            Navigate classrooms, labs, and administrative offices across Ground, First, and Second floors with step-by-step routes and checkpoint verification.
          </p>
        </div>

        {/* Optional Checkpoint Banner if one was pre-loaded */}
        {checkpointName && (
          <div className="welcome-checkpoint-note" role="status">
            <span aria-hidden="true">📍</span>
            <span>{t.checkpointDetected}: <strong>{checkpointName}</strong></span>
          </div>
        )}

        {/* Primary CTA */}
        <div className="welcome-actions">
          <button
            type="button"
            className="welcome-start-btn"
            onClick={onStartNavigation}
          >
            <span>{t.startNavigation}</span>
            <span className="welcome-btn-arrow" aria-hidden="true">→</span>
          </button>
        </div>

        {/* Quick Feature Highlights */}
        <div className="welcome-features" aria-label="Key features">
          <div className="welcome-feature-item">
            <span className="welcome-feature-icon" aria-hidden="true">🗺️</span>
            <span>Multi-Floor Maps</span>
          </div>
          <div className="welcome-feature-item">
            <span className="welcome-feature-icon" aria-hidden="true">♿</span>
            <span>Accessible Routes</span>
          </div>
          <div className="welcome-feature-item">
            <span className="welcome-feature-icon" aria-hidden="true">✅</span>
            <span>QR Arrival Check</span>
          </div>
        </div>
      </div>
    </section>
  );
}
