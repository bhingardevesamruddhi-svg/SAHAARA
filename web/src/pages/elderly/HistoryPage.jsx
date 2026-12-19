import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { sahaara } from '../../api.mjs';
import { useAuth } from '../../context/AuthContext.jsx';
import { AppShell } from '../../components/AppShell.jsx';
import { FeedbackBanner } from '../../components/FeedbackBanner.jsx';
import { LoadingState } from '../../components/LoadingState.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import {
  HELP_SHORT_LABELS,
  MOOD_LABELS,
  ROUTINE_LABELS,
  formatDayWithYear,
  formatTimestampTime,
} from '../../utils/format.js';

function getMonthGrid(year, monthIndex) {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

export function HistoryPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [serverDay, setServerDay] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [monthOffset, setMonthOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await sahaara.adultDashboard();
      setHistory(data.history || []);
      setServerDay(data.day);
      setSelectedDay((prev) => prev || data.history?.[0]?.day || data.day);
    } catch (err) {
      setError(err.message || 'Could not load check-in history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const byDay = useMemo(() => {
    const map = new Map();
    for (const entry of history) map.set(entry.day, entry);
    return map;
  }, [history]);

  const baseDate = useMemo(() => {
    if (serverDay) {
      const [y, m] = serverDay.split('-').map(Number);
      return new Date(Date.UTC(y, m - 1 + monthOffset, 1));
    }
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + monthOffset, 1));
  }, [serverDay, monthOffset]);

  const viewYear = baseDate.getUTCFullYear();
  const viewMonth = baseDate.getUTCMonth();
  const monthLabel = new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(baseDate);
  const cells = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const selectedEntry = selectedDay ? byDay.get(selectedDay) || null : null;

  const moodDotClass = (mood) =>
    mood === 'good' ? 'bg-primary' : mood === 'okay' ? 'bg-olive' : 'bg-accent';

  const moodBadgeVariant = (mood) =>
    mood === 'good' ? 'success' : mood === 'okay' ? 'neutral' : 'accent';

  return (
    <AppShell>
      <main className="w-full max-w-[390px] sm:max-w-[680px] lg:max-w-[920px] mx-auto px-page-margin lg:px-xl pt-lg lg:pt-xl flex flex-col gap-lg">
        <header className="pb-md border-b border-outline-variant flex items-center justify-between gap-sm">
          <div className="flex flex-col gap-2xs">
            <span className="font-label text-label-sm text-on-surface-variant">{monthLabel}</span>
            <h1 className="font-headline text-headline-lg text-on-surface">Wellbeing history</h1>
          </div>
          <span className="px-sm py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums shrink-0">
            {history.length} recent {history.length === 1 ? 'entry' : 'entries'}
          </span>
        </header>

        {error && <FeedbackBanner type="error" message={error} onDismiss={() => setError('')} />}

        {loading ? (
          <LoadingState label="Loading your check-in history..." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
            {/* Calendar */}
            <section className="lg:col-span-7 p-md rounded-card bg-surface-container border border-outline-variant flex flex-col gap-sm">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setMonthOffset((m) => m - 1)}
                  aria-label="Previous month"
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-outline-variant inline-flex items-center justify-center hover:bg-secondary"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                </button>
                <span className="font-title text-title-md text-on-surface">{monthLabel}</span>
                <button
                  type="button"
                  disabled={monthOffset >= 0}
                  onClick={() => setMonthOffset((m) => m + 1)}
                  aria-label="Next month"
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-outline-variant inline-flex items-center justify-center hover:bg-secondary disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                </button>
              </div>

              <div className="grid grid-cols-7 text-center font-label text-label-sm text-on-surface-variant">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <span key={`${d}-${i}`}>{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-y-1 text-center font-body text-body-md tabular-nums">
                {cells.map((dayNum, idx) => {
                  if (dayNum === null) return <span key={`empty-${idx}`} className="h-11" />;
                  const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                  const entry = byDay.get(iso);
                  const isSelected = iso === selectedDay;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedDay(iso)}
                      aria-label={`${formatDayWithYear(iso)}${entry ? `, ${MOOD_LABELS[entry.mood]}` : ', no check-in'}`}
                      aria-pressed={isSelected}
                      className={`h-11 rounded-full flex flex-col items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface hover:bg-secondary'
                      }`}
                    >
                      <span>{dayNum}</span>
                      {entry && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-surface-container' : moodDotClass(entry.mood)
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-xs border-t border-outline-variant flex items-center justify-around font-label text-label-sm text-on-surface-variant">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                  Good
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-olive" />
                  Okay
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                  Not Well
                </span>
              </div>
            </section>

            {/* Selected Day Detail */}
            <div className="lg:col-span-5 flex flex-col gap-md">
              {selectedEntry ? (
                <section className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col gap-sm">
                  <div className="flex items-center justify-between gap-sm">
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      {formatDayWithYear(selectedEntry.day)}
                    </h2>
                    <StatusBadge variant={moodBadgeVariant(selectedEntry.mood)} pill icon={false}>
                      {MOOD_LABELS[selectedEntry.mood] || selectedEntry.mood}
                    </StatusBadge>
                  </div>
                  <div className="flex flex-col divide-y divide-outline-variant">
                    <div className="py-xs flex items-center justify-between gap-sm">
                      <span className="font-label text-label-sm text-on-surface-variant">
                        Submitted at
                      </span>
                      <span className="font-title text-title-md text-on-surface tabular-nums">
                        {formatTimestampTime(selectedEntry.submitted_at, user?.timezone)}
                      </span>
                    </div>
                    <div className="py-xs flex items-center justify-between gap-sm">
                      <span className="font-label text-label-sm text-on-surface-variant">
                        Routine
                      </span>
                      <span className="font-title text-title-md text-on-surface">
                        {ROUTINE_LABELS[selectedEntry.routine] || selectedEntry.routine}
                      </span>
                    </div>
                    <div className="py-xs flex items-center justify-between gap-sm">
                      <span className="font-label text-label-sm text-on-surface-variant">
                        Support request
                      </span>
                      <span className="font-title text-title-md text-on-surface text-right">
                        {HELP_SHORT_LABELS[selectedEntry.needs_help] || selectedEntry.needs_help}
                      </span>
                    </div>
                    <div className="pt-xs flex flex-col gap-2xs">
                      <span className="font-label text-label-sm text-on-surface-variant">
                        Personal note
                      </span>
                      <p className="font-body text-body-md text-on-surface break-words">
                        {selectedEntry.note || 'No note added.'}
                      </p>
                    </div>
                  </div>
                </section>
              ) : (
                <EmptyState
                  icon="calendar_today"
                  title={selectedDay ? formatDayWithYear(selectedDay) : 'No check-ins yet'}
                  description={
                    history.length === 0
                      ? 'Submit your first daily check-in to start building your wellbeing journal.'
                      : 'No check-in was submitted on this day. Up to 30 recent entries are shown.'
                  }
                  action={
                    selectedDay === serverDay && (
                      <Link
                        to="/check-in"
                        className="min-h-[48px] px-lg rounded-xl bg-primary text-on-primary font-label text-label-md inline-flex items-center justify-center"
                      >
                        Check in now
                      </Link>
                    )
                  }
                />
              )}
            </div>
          </div>
        )}
      </main>
    </AppShell>
  );
}
