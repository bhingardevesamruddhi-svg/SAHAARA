import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { sahaara } from '../../api.mjs';
import { useAuth } from '../../context/AuthContext.jsx';
import { usePrefs } from '../../context/PrefsContext.jsx';
import { AppShell } from '../../components/AppShell.jsx';
import { AvatarInitials } from '../../components/AvatarInitials.jsx';
import { FeedbackBanner } from '../../components/FeedbackBanner.jsx';
import { TIMEZONE_OPTIONS } from '../../utils/format.js';
import { LANGUAGES } from '../../utils/i18n.js';

export function ProfileSettingsPage() {
  const navigate = useNavigate();
  const { user, updateSettings, logout } = useAuth();
  const {
    language,
    setLanguage,
    textSize,
    setTextSize,
    voiceAssist,
    setVoiceAssist,
    reducedMotion,
    setReducedMotion,
  } = usePrefs();

  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Kolkata');
  const [deadline, setDeadline] = useState(user?.checkin_deadline || '19:00');
  const [connectionSummary, setConnectionSummary] = useState('');
  const [openAlertCount, setOpenAlertCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const isAdult = user?.role === 'older_adult';

  useEffect(() => {
    setTimezone(user?.timezone || 'Asia/Kolkata');
    setDeadline(user?.checkin_deadline || '19:00');
  }, [user]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (isAdult) {
          const dash = await sahaara.adultDashboard();
          if (!active) return;
          const count = dash.connections?.length || 0;
          setConnectionSummary(
            count === 0
              ? 'No caregivers connected'
              : count === 1
                ? `${dash.connections[0].name} · Consent active`
                : `${count} caregivers connected`
          );
        } else if (user?.role === 'caregiver') {
          const dash = await sahaara.caregiverDashboard();
          if (!active) return;
          const open = (dash.adults || []).reduce(
            (sum, a) =>
              sum + (a.alerts || []).filter((al) => !al.acknowledged_at && !al.resolved_at).length,
            0
          );
          setOpenAlertCount(open);
        }
      } catch {
        // Non-critical summary.
      }
    })();
    return () => {
      active = false;
    };
  }, [isAdult, user?.role]);

  async function handleSaveSettings(e) {
    e.preventDefault();
    setError('');
    setFeedback('');
    setSaving(true);
    try {
      const payload = isAdult ? { timezone, checkin_deadline: deadline } : { timezone };
      await updateSettings(payload);
      setFeedback('Settings saved to your account.');
    } catch (err) {
      setError(err.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setSigningOut(true);
    try {
      await logout();
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not sign out.');
      setSigningOut(false);
    }
  }

  return (
    <AppShell openAlertCount={openAlertCount}>
      <main className="w-full max-w-[390px] sm:max-w-[600px] lg:max-w-[720px] mx-auto px-page-margin lg:px-xl pt-lg lg:pt-xl pb-lg flex flex-col gap-lg">
        <header className="pb-md border-b border-outline-variant">
          <h1 className="font-headline text-headline-lg text-on-surface">Profile &amp; settings</h1>
        </header>

        {error && <FeedbackBanner type="error" message={error} onDismiss={() => setError('')} />}
        {feedback && (
          <FeedbackBanner type="success" message={feedback} onDismiss={() => setFeedback('')} />
        )}

        {/* Personal Info */}
        <section className="p-md rounded-card bg-surface-container border border-outline-variant flex items-center gap-md">
          <AvatarInitials
            name={user?.name}
            size="xl"
            tone={isAdult ? 'accent' : 'primary'}
          />
          <div className="flex flex-col min-w-0">
            <h2 className="font-headline text-headline-sm text-on-surface truncate">{user?.name}</h2>
            <span className="font-body text-body-md text-on-surface-variant truncate">
              {user?.email}
            </span>
            <span className="font-label text-label-sm text-primary">
              {isAdult ? 'Older adult' : 'Caregiver'} · {user?.timezone}
            </span>
          </div>
        </section>

        {/* Account Settings (Persisted in SQLite) */}
        <form
          onSubmit={handleSaveSettings}
          className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col gap-md"
        >
          <div className="flex flex-col gap-2xs">
            <h2 className="font-headline text-headline-sm text-on-surface">Account schedule</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Saved securely to your account.
            </p>
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="tz-select" className="font-label text-label-md text-on-surface">
              Time zone
            </label>
            <select
              id="tz-select"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="min-h-[48px] px-sm rounded-input bg-surface border border-outline-variant font-body text-body-md text-on-surface"
            >
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>

          {isAdult && (
            <div className="flex flex-col gap-2xs">
              <label htmlFor="deadline-input" className="font-label text-label-md text-on-surface">
                Daily check-in deadline
              </label>
              <input
                id="deadline-input"
                type="time"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="min-h-[48px] px-sm rounded-input bg-surface border border-outline-variant font-body text-body-md tabular-nums"
              />
              <span className="font-body text-body-sm text-on-surface-variant">
                If you haven&rsquo;t checked in by this time, connected caregivers receive a missed check-in prompt.
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="min-h-[48px] px-lg rounded-xl bg-primary text-on-primary font-label text-label-md hover:opacity-95 disabled:opacity-60 self-start"
          >
            {saving ? 'Saving...' : 'Save account settings'}
          </button>
        </form>

        {/* Language & Accessibility (Client-side session preferences) */}
        <section className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col gap-md">
          <div className="flex flex-col gap-2xs">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Comfort &amp; accessibility
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Adjust display comfort for this session.
            </p>
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="lang-select" className="font-label text-label-md text-on-surface">
              Preferred language
            </label>
            <select
              id="lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="min-h-[48px] px-sm rounded-input bg-surface border border-outline-variant font-body text-body-md text-on-surface"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} {l.code !== 'en' ? `(${l.subtitle})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2xs">
            <span className="font-label text-label-md text-on-surface">Text size</span>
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
                  className={`min-h-[48px] rounded-xl font-label ${opt.cls} ${
                    textSize === opt.id
                      ? 'border-2 border-primary bg-primary-container text-on-primary-container'
                      : 'border border-outline-variant bg-surface text-on-surface'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-xs border-t border-outline-variant flex items-center justify-between gap-sm">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface">Voice assistance</span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Enable browser read-aloud and dictation
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={voiceAssist}
              onClick={() => setVoiceAssist((v) => !v)}
              className={`w-12 h-7 rounded-full p-1 transition-colors flex shrink-0 ${
                voiceAssist ? 'bg-primary justify-end' : 'bg-outline justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-surface-container block" />
            </button>
          </div>

          <div className="pt-xs border-t border-outline-variant flex items-center justify-between gap-sm">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface">Reduced motion</span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Minimize screen transitions
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={reducedMotion}
              onClick={() => setReducedMotion((v) => !v)}
              className={`w-12 h-7 rounded-full p-1 transition-colors flex shrink-0 ${
                reducedMotion ? 'bg-primary justify-end' : 'bg-outline justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-surface-container block" />
            </button>
          </div>
        </section>

        {/* Connected Accounts & Privacy */}
        <section className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col divide-y divide-outline-variant">
          {isAdult ? (
            <Link
              to="/caregivers"
              className="pb-sm min-h-[56px] flex items-center justify-between hover:text-primary"
            >
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-surface">Connected family</span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {connectionSummary || 'Manage invitations & consent'}
                </span>
              </div>
              <span className="material-symbols-outlined text-[22px] text-on-surface-variant">
                chevron_right
              </span>
            </Link>
          ) : (
            <Link
              to="/caregiver"
              className="pb-sm min-h-[56px] flex items-center justify-between hover:text-primary"
            >
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-surface">Connected older adults</span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  Manage connections or enter an invitation code
                </span>
              </div>
              <span className="material-symbols-outlined text-[22px] text-on-surface-variant">
                chevron_right
              </span>
            </Link>
          )}

          <div className="pt-sm flex items-center justify-between gap-sm">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface">Privacy controls</span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {isAdult
                  ? 'Only check-ins submitted after linking are shared'
                  : 'Access is consent-based and revocable anytime'}
              </span>
            </div>
            <span className="material-symbols-outlined text-[20px] text-primary shrink-0">
              verified_user
            </span>
          </div>
        </section>

        {/* Sign Out */}
        <button
          type="button"
          disabled={signingOut}
          onClick={handleLogout}
          className="w-full min-h-[52px] rounded-xl border border-outline-variant bg-surface-container text-error font-label text-label-md inline-flex items-center justify-center gap-xs hover:bg-error-container disabled:opacity-60 transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span>{signingOut ? 'Signing out...' : 'Sign out'}</span>
        </button>
      </main>
    </AppShell>
  );
}
