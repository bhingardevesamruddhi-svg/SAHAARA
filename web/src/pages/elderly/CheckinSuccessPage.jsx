import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sahaara } from '../../api.mjs';
import { useAuth } from '../../context/AuthContext.jsx';
import { BrandLogo } from '../../components/BrandLogo.jsx';
import { LoadingState } from '../../components/LoadingState.jsx';
import {
  HELP_SHORT_LABELS,
  MOOD_LABELS,
  ROUTINE_LABELS,
  firstName,
  formatTimestampDateTime,
} from '../../utils/format.js';

export function CheckinSuccessPage() {
  const { user } = useAuth();
  const location = useLocation();
  const routeState = location.state || null;

  const [checkin, setCheckin] = useState(routeState?.checkin || null);
  const [urgentGuidance, setUrgentGuidance] = useState(routeState?.urgent_guidance || null);
  const [caregiverNames, setCaregiverNames] = useState(routeState?.caregiverNames || []);
  const [loading, setLoading] = useState(!routeState?.checkin);

  useEffect(() => {
    if (routeState?.checkin) return;
    let active = true;
    (async () => {
      try {
        const dash = await sahaara.adultDashboard();
        if (!active) return;
        setCheckin(dash.checkin);
        setCaregiverNames((dash.connections || []).map((c) => c.name));
        if (dash.checkin?.needs_help === 'urgent') {
          setUrgentGuidance(
            'If you need immediate help, contact local emergency services or someone nearby now. Do not wait for this app.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [routeState]);

  return (
    <div className="min-h-screen w-full max-w-[390px] sm:max-w-[480px] mx-auto px-page-margin py-xl flex flex-col justify-between gap-xl">
      <header>
        <BrandLogo size="sm" />
      </header>

      <main className="flex-1 flex flex-col justify-center gap-lg">
        {loading ? (
          <LoadingState label="Loading check-in summary..." />
        ) : (
          <>
            <div className="w-16 h-16 rounded-full bg-success-container border border-outline-variant flex items-center justify-center">
              <svg className="w-8 h-8 text-primary" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path
                  className="check-stroke"
                  d="M8 16.5L13.5 22L24.5 11"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="flex flex-col gap-xs">
              <h1 className="font-headline text-headline-lg text-on-surface text-balance">
                Thank you, {firstName(user?.name)}. Your check-in is complete.
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant">
                {caregiverNames.length > 0
                  ? 'Your update is now visible to your connected caregivers.'
                  : 'Your update has been saved to your daily journal.'}
              </p>
            </div>

            {urgentGuidance && (
              <div
                role="alert"
                className="p-md rounded-card bg-error-container border border-error flex flex-col gap-xs"
              >
                <p className="font-title text-title-md text-on-error-container">{urgentGuidance}</p>
                <a
                  href="tel:112"
                  className="min-h-[48px] px-md rounded-xl bg-error text-on-error font-label text-label-md inline-flex items-center justify-center gap-xs"
                >
                  <span className="material-symbols-outlined text-[20px]">call</span>
                  <span>Call emergency services (112)</span>
                </a>
              </div>
            )}

            {checkin && (
              <section className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col divide-y divide-outline-variant">
                <div className="pb-sm flex items-center justify-between gap-sm">
                  <span className="font-label text-label-sm text-on-surface-variant">Submitted</span>
                  <span className="font-title text-title-md text-on-surface tabular-nums">
                    {formatTimestampDateTime(checkin.submitted_at, user?.timezone)}
                  </span>
                </div>
                <div className="py-sm flex items-center justify-between gap-sm">
                  <span className="font-label text-label-sm text-on-surface-variant">Feeling today</span>
                  <span className="font-title text-title-md text-primary">
                    {MOOD_LABELS[checkin.mood] || checkin.mood}
                  </span>
                </div>
                <div className="py-sm flex items-center justify-between gap-sm">
                  <span className="font-label text-label-sm text-on-surface-variant">Routine</span>
                  <span className="font-title text-title-md text-on-surface">
                    {ROUTINE_LABELS[checkin.routine] || checkin.routine}
                  </span>
                </div>
                <div className="py-sm flex items-center justify-between gap-sm">
                  <span className="font-label text-label-sm text-on-surface-variant">Support</span>
                  <span className="font-title text-title-md text-on-surface">
                    {HELP_SHORT_LABELS[checkin.needs_help] || checkin.needs_help}
                  </span>
                </div>
                <div className="pt-sm flex items-center justify-between gap-sm">
                  <span className="font-label text-label-sm text-on-surface-variant">Shared with</span>
                  <span className="font-title text-title-md text-on-surface text-right">
                    {caregiverNames.length > 0
                      ? caregiverNames.join(', ')
                      : 'No caregiver connected'}
                  </span>
                </div>
                {checkin.note && (
                  <div className="pt-sm flex flex-col gap-2xs">
                    <span className="font-label text-label-sm text-on-surface-variant">Note</span>
                    <p className="font-body text-body-md text-on-surface break-words">{checkin.note}</p>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      <footer className="flex flex-col gap-sm">
        <Link
          to="/home"
          className="w-full min-h-[52px] px-lg rounded-xl bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center hover:opacity-95 transition-opacity duration-state-change"
        >
          Return home
        </Link>
        <Link
          to="/check-in"
          className="w-full min-h-[48px] px-lg rounded-xl border border-outline-variant bg-surface-container text-on-surface font-label text-label-md inline-flex items-center justify-center hover:bg-secondary transition-colors duration-state-change"
        >
          Edit today&rsquo;s check-in
        </Link>
      </footer>
    </div>
  );
}
