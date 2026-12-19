import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sahaara } from '../../api.mjs';
import { AppShell } from '../../components/AppShell.jsx';
import { FeedbackBanner } from '../../components/FeedbackBanner.jsx';
import { LoadingState } from '../../components/LoadingState.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { ConfirmInline } from '../../components/ConfirmInline.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import {
  REMINDER_KIND_LABELS,
  formatDayLong,
  formatDayShort,
  formatTime24To12,
} from '../../utils/format.js';

export function RemindersPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [tab, setTab] = useState('today'); // 'today' | 'all'

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await sahaara.adultDashboard();
      setDashboard(data);
    } catch (err) {
      setError(err.message || 'Could not load reminders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleComplete(id) {
    setError('');
    setBusyId(id);
    try {
      await sahaara.completeReminder(id);
      await load();
    } catch (err) {
      setError(err.message || 'Could not mark reminder complete.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id) {
    setError('');
    setBusyId(id);
    try {
      await sahaara.removeReminder(id);
      setConfirmDeleteId(null);
      await load();
    } catch (err) {
      setError(err.message || 'Could not remove reminder.');
    } finally {
      setBusyId(null);
    }
  }

  const todayReminders = dashboard?.reminders || [];
  const allReminders = dashboard?.all_reminders || [];
  const completedCount = todayReminders.filter((r) => r.status === 'completed').length;
  const pct = todayReminders.length > 0 ? Math.round((completedCount / todayReminders.length) * 100) : 0;

  return (
    <AppShell>
      <main className="w-full max-w-[390px] sm:max-w-[680px] lg:max-w-[900px] mx-auto px-page-margin lg:px-xl pt-lg lg:pt-xl flex flex-col gap-lg">
        <header className="pb-md border-b border-outline-variant flex items-center justify-between gap-sm">
          <div className="flex flex-col gap-2xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {dashboard ? formatDayShort(dashboard.day) : 'Schedule'} ·{' '}
              {dashboard ? formatDayLong(dashboard.day).split(',')[0] : ''}
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface">Daily routine</h1>
          </div>
          <Link
            to="/reminders/new"
            className="min-h-[48px] px-md rounded-xl bg-primary text-on-primary font-label text-label-md inline-flex items-center gap-2xs hover:opacity-95 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            <span>Add</span>
          </Link>
        </header>

        {error && <FeedbackBanner type="error" message={error} onDismiss={() => setError('')} />}

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 border-b border-outline-variant" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'today'}
            onClick={() => setTab('today')}
            className={`min-h-[48px] border-b-2 font-label text-label-md transition-colors ${
              tab === 'today'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Today ({todayReminders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            onClick={() => setTab('all')}
            className={`min-h-[48px] border-b-2 font-label text-label-md transition-colors ${
              tab === 'all'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Manage all ({allReminders.length})
          </button>
        </div>

        {loading ? (
          <LoadingState label="Loading your routine..." />
        ) : tab === 'today' ? (
          <>
            {/* Daily Progress */}
            <section className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col gap-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">Today&rsquo;s progress</span>
                <span className="font-title text-title-md text-primary tabular-nums">
                  {completedCount} of {todayReminders.length} completed
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-surface-enter"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </section>

            {todayReminders.length === 0 ? (
              <EmptyState
                icon="event_note"
                title="No reminders for today"
                description="Create a daily or one-time reminder for personal tasks, appointments, or medicine times."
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
              <section className="relative pl-6 flex flex-col gap-sm border-l border-outline-variant ml-2">
                {todayReminders.map((r) => {
                  const isDone = r.status === 'completed';
                  const isDue = r.status === 'due';
                  return (
                    <article
                      key={r.id}
                      className={`relative rounded-card bg-surface-container border p-md flex flex-col gap-xs ${
                        isDue ? 'border-primary' : 'border-outline-variant'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[31px] top-6 w-4 h-4 rounded-full border-2 ${
                          isDone
                            ? 'bg-primary border-surface'
                            : isDue
                              ? 'bg-accent border-surface'
                              : 'bg-surface-container border-outline'
                        }`}
                      />
                      <div className="flex items-center justify-between gap-sm">
                        <div className="flex-1 flex flex-col gap-2xs min-w-0">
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
                            {r.day ? ` · One-time` : ' · Daily'}
                          </span>
                          <span
                            className={`font-title text-title-md break-words ${
                              isDone ? 'text-on-surface-variant line-through' : 'text-on-surface'
                            }`}
                          >
                            {r.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-xs shrink-0">
                          {isDone ? (
                            <StatusBadge variant="success" pill>
                              Done
                            </StatusBadge>
                          ) : (
                            <button
                              type="button"
                              disabled={busyId === r.id}
                              onClick={() => handleComplete(r.id)}
                              aria-label={`Mark ${r.title} complete`}
                              className="min-h-[48px] px-sm rounded-xl border border-primary text-primary font-label text-label-sm hover:bg-primary-container inline-flex items-center gap-1 disabled:opacity-50"
                            >
                              <span className="material-symbols-outlined text-[18px]">check</span>
                              <span>{busyId === r.id ? 'Saving...' : 'Done'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </>
        ) : allReminders.length === 0 ? (
          <EmptyState
            icon="event_note"
            title="No active reminders"
            description="Your active reminders will appear here so you can review or remove them anytime."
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
          <section className="flex flex-col gap-sm">
            <p className="font-body text-body-sm text-on-surface-variant">
              Reminders show titles and times only. SAHAARA does not assess medication dosing or adherence.
            </p>
            {allReminders.map((r) => (
              <article
                key={r.id}
                className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col gap-sm"
              >
                <div className="flex items-center justify-between gap-sm">
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface break-words">
                      {r.title}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {formatTime24To12(r.time)} · {REMINDER_KIND_LABELS[r.kind] || r.kind} ·{' '}
                      {r.day ? formatDayShort(r.day) : 'Every day'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(r.id)}
                    aria-label={`Remove ${r.title}`}
                    className="min-h-[48px] px-md rounded-xl border border-outline-variant text-error font-label text-label-sm hover:bg-error-container shrink-0"
                  >
                    Remove
                  </button>
                </div>

                {confirmDeleteId === r.id && (
                  <ConfirmInline
                    message={`Remove "${r.title}" from your reminders?`}
                    confirmLabel="Remove"
                    busy={busyId === r.id}
                    onCancel={() => setConfirmDeleteId(null)}
                    onConfirm={() => handleDelete(r.id)}
                  />
                )}
              </article>
            ))}
          </section>
        )}
      </main>
    </AppShell>
  );
}
