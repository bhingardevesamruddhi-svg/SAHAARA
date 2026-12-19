import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { usePrefs } from '../context/PrefsContext.jsx';
import { TIMEZONE_OPTIONS, firstName } from '../utils/format.js';
import { LANGUAGES } from '../utils/i18n.js';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';

export function PersonalisationPage() {
  const navigate = useNavigate();
  const { user, updateSettings } = useAuth();
  const { language, setLanguage, textSize, setTextSize, voiceAssist, setVoiceAssist } = usePrefs();

  const [deadline, setDeadline] = useState(user?.checkin_deadline || '19:00');
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Kolkata');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const previewFontSize =
    textSize === 'extra' ? '22px' : textSize === 'standard' ? '16px' : '18px';

  async function handleContinue() {
    setError('');
    setSaving(true);
    try {
      await updateSettings({ timezone, checkin_deadline: deadline });
      navigate('/caregivers');
    } catch (err) {
      setError(err.message || 'Could not save your preferences.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen w-full max-w-[390px] sm:max-w-[500px] mx-auto px-page-margin py-lg flex flex-col justify-between gap-lg">
      <header className="flex items-center justify-between">
        <Link
          to="/home"
          aria-label="Skip to home"
          className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-full bg-surface-container border border-outline-variant text-on-surface inline-flex items-center justify-center hover:bg-secondary"
        >
          <span className="material-symbols-outlined text-[22px]">close</span>
        </Link>
        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">Step 3 of 3</span>
      </header>

      <main className="flex-1 flex flex-col gap-lg">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            Make SAHAARA comfortable for you
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Adjust text size, check-in deadline, and voice support.
          </p>
        </div>

        {error && <FeedbackBanner type="error" message={error} onDismiss={() => setError('')} />}

        {/* Live Accessibility Preview */}
        <section
          aria-live="polite"
          className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col gap-xs"
        >
          <span className="font-label text-label-sm text-primary">Live preview</span>
          <p
            style={{ fontSize: previewFontSize }}
            className="font-body text-on-surface transition-all duration-state-change"
          >
            Good morning, {firstName(user?.name)}. How are you feeling today?
          </p>
        </section>

        {/* Text Size Selector */}
        <section className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface">
            Text size <span className="text-on-surface-variant font-normal">(this device)</span>
          </span>
          <div className="grid grid-cols-3 gap-xs">
            {[
              { id: 'standard', label: 'Standard', cls: 'text-label-sm' },
              { id: 'large', label: 'Large', cls: 'text-label-md' },
              { id: 'extra', label: 'Extra', cls: 'text-label-lg' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={textSize === opt.id}
                onClick={() => setTextSize(opt.id)}
                className={`min-h-[48px] rounded-lg font-label ${opt.cls} transition-colors ${
                  textSize === opt.id
                    ? 'border-2 border-primary bg-primary-container text-on-primary-container'
                    : 'border border-outline-variant bg-surface-container text-on-surface hover:bg-secondary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* Language, Schedule & Timezone */}
        <section className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant">
          <div className="py-md flex items-center justify-between gap-md">
            <label htmlFor="pref-lang" className="font-label text-label-md text-on-surface">
              Language
            </label>
            <select
              id="pref-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="min-h-[48px] px-md rounded-md bg-surface-container border border-outline-variant font-body text-body-md text-on-surface"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} {l.code !== 'en' ? `(${l.subtitle})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="py-md flex items-center justify-between gap-md">
            <label htmlFor="pref-time" className="font-label text-label-md text-on-surface">
              Daily check-in deadline
            </label>
            <input
              id="pref-time"
              type="time"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="min-h-[48px] px-md rounded-md bg-surface-container border border-outline-variant font-body text-body-md text-on-surface tabular-nums"
            />
          </div>

          <div className="py-md flex items-center justify-between gap-md">
            <label htmlFor="pref-tz" className="font-label text-label-md text-on-surface">
              Time zone
            </label>
            <select
              id="pref-tz"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="min-h-[48px] max-w-[220px] px-sm rounded-md bg-surface-container border border-outline-variant font-body text-body-md text-on-surface"
            >
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>

          <label className="py-md min-h-[56px] flex items-center justify-between gap-md cursor-pointer">
            <div className="flex flex-col">
              <span className="font-label text-label-md text-on-surface">Voice assistance &amp; read-aloud</span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Uses your browser&rsquo;s built-in speech support
              </span>
            </div>
            <input
              type="checkbox"
              checked={voiceAssist}
              onChange={(e) => setVoiceAssist(e.target.checked)}
              className="w-6 h-6 rounded text-primary focus:ring-primary"
            />
          </label>
        </section>
      </main>

      <footer className="pb-sm">
        <button
          type="button"
          onClick={handleContinue}
          disabled={saving}
          className="w-full min-h-[52px] px-lg rounded-lg bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm hover:opacity-95 disabled:opacity-60 transition-opacity duration-state-change"
        >
          <span>{saving ? 'Saving...' : 'Continue'}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </footer>
    </div>
  );
}
