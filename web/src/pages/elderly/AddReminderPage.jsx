import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { sahaara } from '../../api.mjs';
import { useAuth } from '../../context/AuthContext.jsx';
import { FeedbackBanner } from '../../components/FeedbackBanner.jsx';

const CATEGORIES = [
  { id: 'medicine', label: 'Medicine', icon: 'medication' },
  { id: 'appointment', label: 'Appointment', icon: 'event' },
  { id: 'task', label: 'Task', icon: 'task_alt' },
];

export function AddReminderPage() {
  const navigate = useNavigate();
  const { day: serverDay } = useAuth();

  const todayFallback = new Date().toISOString().slice(0, 10);
  const minDay = serverDay || todayFallback;

  const [title, setTitle] = useState('');
  const [kind, setKind] = useState('medicine');
  const [time, setTime] = useState('09:00');
  const [frequency, setFrequency] = useState('daily'); // 'daily' | 'once'
  const [date, setDate] = useState(minDay);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (serverDay) setDate(serverDay);
  }, [serverDay]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a title for your reminder.');
      return;
    }
    if (!time) {
      setError('Please select a time.');
      return;
    }
    if (frequency === 'once' && (!date || date < minDay)) {
      setError('Please select today or an upcoming date.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: trimmed,
        kind,
        time,
        ...(frequency === 'once' ? { day: date } : {}),
      };
      await sahaara.createReminder(payload);
      navigate('/reminders');
    } catch (err) {
      setError(err.message || 'Could not save reminder.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface-container-high flex flex-col justify-end sm:justify-center sm:p-lg">
      <div className="w-full max-w-[390px] sm:max-w-[480px] mx-auto flex flex-col justify-end">
        {/* Context Header */}
        <div className="px-page-margin pt-lg pb-md flex items-center justify-between">
          <span className="font-headline text-headline-md text-on-surface/80">Daily routine</span>
          <Link
            to="/reminders"
            aria-label="Close"
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-surface-container border border-outline-variant inline-flex items-center justify-center hover:bg-secondary"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </Link>
        </div>

        {/* Bottom Sheet / Card */}
        <main className="bg-surface-container rounded-t-2xl sm:rounded-card border-t sm:border border-outline-variant px-page-margin pt-lg pb-xl flex flex-col gap-lg">
          <div className="w-10 h-1 rounded-full bg-outline-variant mx-auto sm:hidden" aria-hidden="true" />

          <div className="flex flex-col gap-2xs">
            <h1 className="font-headline text-headline-md text-on-surface">Add a reminder</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Keep your day calm and predictable. Titles and times only.
            </p>
          </div>

          {error && <FeedbackBanner type="error" message={error} onDismiss={() => setError('')} />}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-md">
            {/* Title */}
            <div className="flex flex-col gap-2xs">
              <label htmlFor="reminder-title" className="font-label text-label-md text-on-surface">
                What would you like to remember?
              </label>
              <input
                id="reminder-title"
                type="text"
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Evening walk"
                className="min-h-[52px] px-md rounded-input bg-surface border border-outline-variant font-body text-body-lg text-on-surface focus:border-primary focus:ring-0"
              />
            </div>

            {/* Category */}
            <div className="flex flex-col gap-2xs">
              <span className="font-label text-label-md text-on-surface">Category</span>
              <div className="grid grid-cols-3 gap-xs" role="radiogroup" aria-label="Reminder category">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="radio"
                    aria-checked={kind === cat.id}
                    onClick={() => setKind(cat.id)}
                    className={`min-h-[56px] px-xs rounded-xl font-label text-label-sm flex flex-col items-center justify-center gap-1 transition-colors ${
                      kind === cat.id
                        ? 'border-2 border-primary bg-primary-container text-on-primary-container'
                        : 'border border-outline-variant bg-surface text-on-surface hover:bg-secondary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {cat.icon}
                    </span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Repeat */}
            <div className="flex flex-col gap-2xs">
              <span className="font-label text-label-md text-on-surface">Repeat</span>
              <div className="grid grid-cols-2 gap-xs" role="radiogroup" aria-label="Repeat frequency">
                <button
                  type="button"
                  role="radio"
                  aria-checked={frequency === 'daily'}
                  onClick={() => setFrequency('daily')}
                  className={`min-h-[48px] rounded-xl font-label text-label-md ${
                    frequency === 'daily'
                      ? 'border-2 border-primary bg-primary-container text-on-primary-container'
                      : 'border border-outline-variant bg-surface text-on-surface'
                  }`}
                >
                  Every day
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={frequency === 'once'}
                  onClick={() => setFrequency('once')}
                  className={`min-h-[48px] rounded-xl font-label text-label-md ${
                    frequency === 'once'
                      ? 'border-2 border-primary bg-primary-container text-on-primary-container'
                      : 'border border-outline-variant bg-surface text-on-surface'
                  }`}
                >
                  One-time
                </button>
              </div>
            </div>

            {/* Time & Optional Date */}
            <div className={`grid gap-sm ${frequency === 'once' ? 'grid-cols-2' : 'grid-cols-1'}`}>
              <div className="flex flex-col gap-2xs">
                <label htmlFor="reminder-time" className="font-label text-label-md text-on-surface">
                  Time
                </label>
                <input
                  id="reminder-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="min-h-[52px] px-sm rounded-input bg-surface border border-outline-variant font-body text-body-lg text-on-surface tabular-nums focus:border-primary focus:ring-0"
                />
              </div>
              {frequency === 'once' && (
                <div className="flex flex-col gap-2xs">
                  <label htmlFor="reminder-date" className="font-label text-label-md text-on-surface">
                    Date
                  </label>
                  <input
                    id="reminder-date"
                    type="date"
                    min={minDay}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="min-h-[52px] px-sm rounded-input bg-surface border border-outline-variant font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-0"
                  />
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-sm flex flex-col gap-xs">
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[52px] rounded-xl bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center hover:opacity-95 disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Save reminder'}
              </button>
              <Link
                to="/reminders"
                className="w-full min-h-[48px] rounded-xl border border-outline-variant bg-surface-container text-on-surface font-label text-label-md inline-flex items-center justify-center hover:bg-secondary"
              >
                Cancel
              </Link>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
