import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { sahaara } from '../../api.mjs';
import { useAuth } from '../../context/AuthContext.jsx';
import { usePrefs } from '../../context/PrefsContext.jsx';
import { AppShell } from '../../components/AppShell.jsx';
import { BrandLogo } from '../../components/BrandLogo.jsx';
import { AvatarInitials } from '../../components/AvatarInitials.jsx';
import { MoodIcon } from '../../components/MoodIcon.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { FeedbackBanner } from '../../components/FeedbackBanner.jsx';
import { LoadingState } from '../../components/LoadingState.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import {
  MOOD_LABELS,
  REMINDER_KIND_LABELS,
  formatDayLong,
  formatTime24To12,
  formatTimestampTime,
  greetingForTime,
} from '../../utils/format.js';
import { speakText, stopSpeaking, supportsSpeechSynthesis } from '../../utils/speech.js';

export function ElderlyHomePage() {
  const { user } = useAuth();
  const { voiceAssist, langMeta, t } = usePrefs();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [selectedMood, setSelectedMood] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyReminderId, setBusyReminderId] = useState(null);
  const [reading, setReading] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await sahaara.adultDashboard();
      setDashboard(data);
      if (data.checkin?.mood) {
        setSelectedMood(data.checkin.mood);
      }
    } catch (err) {
      setError(err.message || 'Could not load your dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    return () => stopSpeaking();
  }, [load]);

  async function handleComplete(reminderId) {
    setError('');
    setBusyReminderId(reminderId);
    try {
      await sahaara.completeReminder(reminderId);
      await load();
    } catch (err) {
      setError(err.message || 'Could not mark reminder complete.');
    } finally {
      setBusyReminderId(null);
    }
  }

  function handleReadAloud() {
    if (!dashboard) return;
    if (reading) {
      stopSpeaking();
      setReading(false);
      return;
    }
    const statusText = dashboard.checkin
      ? `Today's check-in is complete. You reported feeling ${MOOD_LABELS[dashboard.checkin.mood]}.`
      : `Your daily check-in is due by ${formatTime24To12(dashboard.deadline)}.`;
    const completedCount = dashboard.reminders.filter((r) => r.status === 'completed').length;
    const summary = `${greetingForTime(dashboard.time, user?.name)} ${statusText} You have completed ${completedCount} of ${dashboard.reminders.length} reminders today.`;
    setReading(true);
    const ok = speakText(summary, {
      lang: langMeta.speechLang,
      onEnd: () => setReading(false),
      onError: (msg) => {
        setReading(false);
        setError(msg);
      },
    });
    if (!ok) setReading(false);
  }

  const canSpeak = voiceAssist && supportsSpeechSynthesis();
  const completedCount = dashboard
    ? dashboard.reminders.filter((r) => r.status === 'completed').length
    : 0;
  const primaryCaregiver = dashboard?.connections?.[0] || null;
  const sharedSummary =
    dashboard?.connections?.length > 1
      ? `Shared with ${dashboard.connections.length} caregivers`
      : primaryCaregiver
        ? `Shared with ${primaryCaregiver.name}`
        : 'Not shared yet · Connect family anytime';

  return (
    <AppShell>
      {/* Mobile Top Header */}
      <header className="lg:hidden px-page-margin pt-lg pb-md flex items-center justify-between border-b border-outline-variant">
        <BrandLogo size="sm" />
        <div className="flex items-center gap-xs">
          {canSpeak && (
            <button
              type="button"
              onClick={handleReadAloud}
              aria-label={reading ? 'Stop reading aloud' : "Read today's summary aloud"}
              className={`min-h-[48px] px-sm rounded-full bg-surface-container border border-outline-variant inline-flex items-center gap-xs text-primary font-label text-label-sm hover:bg-secondary transition-colors duration-state-change ${
                reading ? 'playing' : ''
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {reading ? 'stop' : 'volume_up'}
              </span>
              {reading && (
                <span className="inline-flex items-center gap-1 h-3" aria-hidden="true">
                  <span className="wave-bar w-1 h-3 bg-primary rounded-full" />
                  <span className="wave-bar w-1 h-3 bg-primary rounded-full" />
                  <span className="wave-bar w-1 h-3 bg-primary rounded-full" />
                </span>
              )}
              <span>{reading ? 'Stop' : 'Listen'}</span>
            </button>
          )}
          <Link to="/settings" aria-label="Open profile and settings">
            <AvatarInitials name={user?.name} size="md" tone="accent" />
          </Link>
        </div>
      </header>

      <main className="w-full max-w-[390px] sm:max-w-[680px] lg:max-w-[980px] mx-auto px-page-margin lg:px-xl pt-lg lg:pt-xl flex flex-col gap-xl">
        {/* Greeting Header */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-sm lg:pb-md lg:border-b lg:border-outline-variant">
          <div className="flex flex-col gap-2xs">
            <p className="font-label text-label-md text-on-surface-variant">
              {dashboard ? formatDayLong(dashboard.day) : 'Today'}
            </p>
            <h1 className="font-headline text-headline-lg lg:text-display-lg text-on-surface text-balance">
              {greetingForTime(dashboard?.time, user?.name)}
            </h1>
          </div>
          {canSpeak && (
            <button
              type="button"
              onClick={handleReadAloud}
              className={`hidden lg:inline-flex min-h-[48px] px-md rounded-full bg-surface-container border border-outline-variant items-center gap-xs text-primary font-label text-label-sm hover:bg-secondary transition-colors ${
                reading ? 'playing' : ''
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {reading ? 'stop' : 'volume_up'}
              </span>
              <span>{reading ? 'Stop reading' : 'Listen to summary'}</span>
            </button>
          )}
        </section>

        {error && <FeedbackBanner type="error" message={error} onDismiss={() => setError('')} />}

        {loading ? (
          <LoadingState label="Loading today's check-in and routine..." />
        ) : dashboard ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
            {/* Left Column: Check-in Card + Connected Caregiver */}
            <div className="lg:col-span-6 flex flex-col gap-lg">
              <section className="p-md lg:p-lg rounded-card bg-surface-container border border-outline-variant flex flex-col gap-md">
                <div className="flex items-start justify-between gap-sm">
                  <div className="flex flex-col gap-2xs">
                    <span className="font-label text-label-sm text-primary">
                      Daily wellbeing check-in
                    </span>
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      {dashboard.checkin ? "Today's check-in is saved" : t.howFeeling}
                    </h2>
                  </div>
                  {dashboard.checkin ? (
                    <StatusBadge variant="success" pill>
                      Done
                    </StatusBadge>
                  ) : (
                    <StatusBadge variant="neutral" icon="schedule" className="tabular-nums">
                      Due {formatTime24To12(dashboard.deadline)}
                    </StatusBadge>
                  )}
                </div>

                {dashboard.checkin && (
                  <p className="font-body text-body-md text-on-surface-variant">
                    Submitted at{' '}
                    <span className="tabular-nums text-on-surface font-medium">
                      {formatTimestampTime(dashboard.checkin.submitted_at, user?.timezone)}
                    </span>{' '}
                    · Feeling <strong className="text-on-surface">{MOOD_LABELS[dashboard.checkin.mood]}</strong>
                  </p>
                )}

                {/* Mood Quick Selector */}
                <div className="grid grid-cols-3 gap-xs" role="radiogroup" aria-label="How are you feeling today?">
                  {['good', 'okay', 'not_well'].map((moodKey) => {
                    const active = selectedMood === moodKey;
                    return (
                      <button
                        key={moodKey}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSelectedMood(moodKey)}
                        className={`min-h-[88px] p-sm rounded-card flex flex-col items-center justify-center gap-xs transition-all duration-state-change ${
                          active
                            ? 'border-2 border-primary bg-primary-container'
                            : 'border border-outline-variant bg-surface hover:border-primary'
                        }`}
                      >
                        <MoodIcon mood={moodKey} className="w-9 h-9" />
                        <span className="font-label text-label-md text-on-surface">
                          {MOOD_LABELS[moodKey]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(selectedMood ? `/check-in?mood=${selectedMood}` : '/check-in')
                  }
                  className="w-full min-h-[52px] px-lg rounded-xl bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-xs hover:opacity-95 transition-opacity duration-state-change"
                >
                  <span>{dashboard.checkin ? "Update Today's Check-in" : 'Check In Now'}</span>
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>

                <p className="font-body text-body-sm text-on-surface-variant text-center text-balance">
                  Takes under 30 seconds · {sharedSummary}
                </p>
              </section>

              {/* Connected Caregiver Strip */}
              <section className="pt-md border-t border-outline-variant flex items-center justify-between gap-sm">
                <div className="flex items-center gap-sm min-w-0">
                  {primaryCaregiver ? (
                    <AvatarInitials name={primaryCaregiver.name} tone="primary" size="md" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-secondary border border-outline-variant inline-flex items-center justify-center text-on-surface-variant shrink-0">
                      <span className="material-symbols-outlined text-[22px]">person_add</span>
                    </div>
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Connected caregiver
                    </span>
                    <span className="font-title text-title-md text-on-surface truncate">
                      {primaryCaregiver
                        ? dashboard.connections.length > 1
                          ? `${primaryCaregiver.name} +${dashboard.connections.length - 1} more`
                          : primaryCaregiver.name
                        : 'No one connected yet'}
                    </span>
                  </div>
                </div>
                <Link
                  to="/caregivers"
                  className="min-h-[48px] px-md rounded-xl border border-outline-variant bg-surface-container font-label text-label-sm text-on-surface inline-flex items-center justify-center hover:bg-secondary shrink-0"
                >
                  {primaryCaregiver ? 'Manage' : 'Invite'}
                </Link>
              </section>
            </div>

            {/* Right Column: Today's Routine Vertical Timeline */}
            <section className="lg:col-span-6 flex flex-col gap-md">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-2xs">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    Today&rsquo;s routine
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    {dashboard.reminders.length === 0
                      ? 'No reminders scheduled today'
                      : `${completedCount} of ${dashboard.reminders.length} completed`}
                  </p>
                </div>
                <Link
                  to="/reminders"
                  className="min-h-[48px] inline-flex items-center font-label text-label-md text-primary underline underline-offset-4"
                >
                  View all
                </Link>
              </div>

              {dashboard.reminders.length === 0 ? (
                <EmptyState
                  icon="event_note"
                  title="Quiet day ahead"
                  description="Add personal tasks, appointments, or medicine reminders to build a calm daily routine."
                  action={
                    <Link
                      to="/reminders/new"
                      className="min-h-[48px] px-lg rounded-xl bg-primary text-on-primary font-label text-label-md inline-flex items-center justify-center gap-xs"
                    >
                      <span className="material-symbols-outlined text-[20px]">add</span>
                      <span>Add reminder</span>
                    </Link>
                  }
                />
              ) : (
                <div className="relative pl-6 flex flex-col gap-sm border-l border-outline-variant ml-2">
                  {dashboard.reminders.map((r) => {
                    const isDone = r.status === 'completed';
                    const isDue = r.status === 'due';
                    const busy = busyReminderId === r.id;
                    return (
                      <div
                        key={r.id}
                        className={`relative p-md rounded-card bg-surface-container border flex items-center justify-between gap-sm min-h-[64px] transition-colors duration-state-change ${
                          isDue ? 'border-primary' : 'border-outline-variant'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[31px] w-4 h-4 rounded-full border-2 ${
                            isDone
                              ? 'bg-primary border-surface'
                              : isDue
                                ? 'bg-accent border-surface'
                                : 'bg-surface-container border-outline'
                          }`}
                        />
                        <div className="flex flex-col min-w-0">
                          <span
                            className={`font-label text-label-sm tabular-nums ${
                              isDone
                                ? 'text-on-surface-variant line-through'
                                : isDue
                                  ? 'text-on-accent-container'
                                  : 'text-on-surface-variant'
                            }`}
                          >
                            {formatTime24To12(r.time)} · {REMINDER_KIND_LABELS[r.kind] || r.kind}
                            {isDue ? ' · Due now' : isDone ? ' · Completed' : ''}
                          </span>
                          <span
                            className={`font-title text-title-md break-words ${
                              isDone ? 'text-on-surface-variant line-through' : 'text-on-surface'
                            }`}
                          >
                            {r.title}
                          </span>
                        </div>

                        {isDone ? (
                          <span
                            aria-label={`${r.title} completed`}
                            className="w-8 h-8 rounded-full bg-primary text-on-primary inline-flex items-center justify-center shrink-0"
                          >
                            <span className="material-symbols-outlined text-[18px]">check</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleComplete(r.id)}
                            aria-label={`Mark ${r.title} complete`}
                            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full inline-flex items-center justify-center hover:bg-secondary shrink-0 disabled:opacity-50"
                          >
                            <span className="w-8 h-8 rounded-full border-2 border-outline text-transparent hover:border-primary inline-flex items-center justify-center">
                              <span className="material-symbols-outlined text-[18px]">check</span>
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        ) : null}
      </main>
    </AppShell>
  );
}
