import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { sahaara } from '../../api.mjs';
import { useAuth } from '../../context/AuthContext.jsx';
import { AppShell } from '../../components/AppShell.jsx';
import { BrandLogo } from '../../components/BrandLogo.jsx';
import { AvatarInitials } from '../../components/AvatarInitials.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { FeedbackBanner } from '../../components/FeedbackBanner.jsx';
import { LoadingState } from '../../components/LoadingState.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { ConfirmInline } from '../../components/ConfirmInline.jsx';
import {
  ALERT_KIND_LABELS,
  HELP_SHORT_LABELS,
  MOOD_LABELS,
  ROUTINE_LABELS,
  STATUS_LABELS,
  formatDayLong,
  formatTime24To12,
  formatTimestampDateTime,
  greetingForTime,
} from '../../utils/format.js';

function statusBadgeProps(adult) {
  const needsHelp = adult.latest?.needs_help;
  if (adult.status === 'checked_in' && needsHelp === 'urgent') {
    return { variant: 'error', label: 'Urgent help', icon: 'error' };
  }
  if (adult.status === 'checked_in' && needsHelp === 'yes') {
    return { variant: 'accent', label: 'Help requested', icon: 'priority_high' };
  }
  if (adult.status === 'checked_in') {
    return { variant: 'success', label: STATUS_LABELS.checked_in, icon: 'check_circle' };
  }
  if (adult.status === 'missed_checkin') {
    return { variant: 'warning', label: STATUS_LABELS.missed_checkin, icon: 'schedule' };
  }
  return { variant: 'neutral', label: STATUS_LABELS.awaiting_update, icon: 'hourglass_empty' };
}

function avatarToneFor(adult) {
  if (adult.latest?.needs_help === 'urgent') return 'error';
  if (adult.latest?.needs_help === 'yes') return 'accent';
  if (adult.status === 'missed_checkin') return 'warning';
  if (adult.status === 'checked_in') return 'primary';
  return 'secondary';
}

export function CaregiverDashboardPage() {
  const { user, day: serverDay, time: serverTime } = useAuth();
  const [adults, setAdults] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [accepting, setAccepting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmDisconnectId, setConfirmDisconnectId] = useState(null);
  const [disconnectingId, setDisconnectingId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    setError('');
    if (isRefresh) setRefreshing(true);
    try {
      const data = await sahaara.caregiverDashboard();
      const list = data.adults || [];
      setAdults(list);
      setSelectedId((prev) =>
        list.some((a) => a.connection_id === prev) ? prev : list[0]?.connection_id ?? null
      );
    } catch (err) {
      setError(err.message || 'Could not load caregiver dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAcceptInvite(e) {
    e.preventDefault();
    setError('');
    setFeedback('');
    const code = inviteCode.trim();
    if (!code) {
      setError('Please paste an invitation code.');
      return;
    }
    setAccepting(true);
    try {
      await sahaara.acceptInvitation(code);
      setInviteCode('');
      setInviteOpen(false);
      setFeedback('Connected! Updates submitted after linking will appear here.');
      await load(true);
    } catch (err) {
      setError(err.message || 'Invitation invalid or expired.');
    } finally {
      setAccepting(false);
    }
  }

  async function handleDisconnect(connectionId) {
    setError('');
    setFeedback('');
    setDisconnectingId(connectionId);
    try {
      await sahaara.disconnect(connectionId);
      setConfirmDisconnectId(null);
      setMobileDetailOpen(false);
      setFeedback('Disconnected. Shared data has been removed from your dashboard.');
      await load(true);
    } catch (err) {
      setError(err.message || 'Could not disconnect.');
    } finally {
      setDisconnectingId(null);
    }
  }

  const openAlertCount = useMemo(() => {
    return adults.reduce(
      (sum, a) =>
        sum + (a.alerts || []).filter((al) => !al.acknowledged_at && !al.resolved_at).length,
      0
    );
  }, [adults]);

  const counts = useMemo(() => {
    const checked = adults.filter((a) => a.status === 'checked_in').length;
    const awaiting = adults.filter((a) => a.status === 'awaiting_update').length;
    const missed = adults.filter((a) => a.status === 'missed_checkin').length;
    const help = adults.filter(
      (a) => a.latest?.needs_help === 'yes' || a.latest?.needs_help === 'urgent'
    ).length;
    return { checked, awaiting, missed, help };
  }, [adults]);

  const selectedAdult = adults.find((a) => a.connection_id === selectedId) || adults[0] || null;

  return (
    <AppShell openAlertCount={openAlertCount}>
      {/* Mobile Header */}
      <header className="lg:hidden px-page-margin pt-lg pb-md flex items-center justify-between border-b border-outline-variant">
        <BrandLogo size="sm" />
        <div className="flex items-center gap-xs">
          <Link
            to="/caregiver/alerts"
            aria-label={`View alerts (${openAlertCount} open)`}
            className="relative w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-surface-container border border-outline-variant inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[22px] text-on-surface">
              notifications
            </span>
            {openAlertCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-error" />
            )}
          </Link>
          <Link to="/settings" aria-label="Open profile and settings">
            <AvatarInitials name={user?.name} size="md" tone="primary" />
          </Link>
        </div>
      </header>

      <main className="flex-1 p-page-margin lg:p-xl flex flex-col gap-lg lg:gap-xl">
        {/* Greeting Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-md pb-md lg:pb-lg border-b border-outline-variant">
          <div className="flex flex-col gap-2xs">
            <span className="font-label text-label-md text-on-surface-variant">
              {serverDay ? formatDayLong(serverDay) : 'Today'}
            </span>
            <h1 className="font-headline text-headline-lg lg:text-display-lg text-on-surface">
              {greetingForTime(serverTime, user?.name)}
            </h1>
            {adults.length > 0 && (
              <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                {counts.checked} checked in · {counts.awaiting} awaiting update
                {counts.missed > 0 ? ` · ${counts.missed} missed` : ''}
                {counts.help > 0 ? ` · ${counts.help} help requested` : ''}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-xs">
            <button
              type="button"
              disabled={refreshing}
              onClick={() => load(true)}
              className="min-h-[48px] px-md rounded-xl border border-outline-variant bg-surface-container font-label text-label-sm text-on-surface inline-flex items-center gap-1 hover:bg-secondary disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={() => setInviteOpen((v) => !v)}
              className="min-h-[48px] px-md rounded-xl bg-primary text-on-primary font-label text-label-sm inline-flex items-center gap-1 hover:opacity-95"
            >
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              <span>Add via code</span>
            </button>
            {openAlertCount > 0 && (
              <Link
                to="/caregiver/alerts"
                className="hidden lg:inline-flex min-h-[48px] px-md rounded-xl border border-outline-variant bg-surface-container font-label text-label-md text-on-surface items-center gap-xs hover:bg-secondary"
              >
                <span className="w-2 h-2 rounded-full bg-error" aria-hidden="true" />
                <span className="tabular-nums">
                  {openAlertCount} {openAlertCount === 1 ? 'alert needs' : 'alerts need'} attention
                </span>
              </Link>
            )}
          </div>
        </header>

        {error && <FeedbackBanner type="error" message={error} onDismiss={() => setError('')} />}
        {feedback && (
          <FeedbackBanner type="success" message={feedback} onDismiss={() => setFeedback('')} />
        )}

        {/* Accept Invitation Form (shown when toggled or when no adults linked yet) */}
        {(inviteOpen || (!loading && adults.length === 0)) && (
          <section className="p-md lg:p-lg rounded-card bg-surface-container border border-outline-variant flex flex-col gap-sm max-w-2xl">
            <div className="flex flex-col gap-2xs">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Connect an older adult
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Paste the single-use invitation code shared with you. You will only see check-ins submitted after linking.
              </p>
            </div>
            <form onSubmit={handleAcceptInvite} className="flex flex-col sm:flex-row gap-sm">
              <input
                type="text"
                autoComplete="off"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Paste invitation code"
                aria-label="Invitation code"
                className="flex-1 min-h-[52px] px-md rounded-input bg-surface border border-outline-variant font-mono text-body-md text-on-surface focus:border-primary focus:ring-0"
              />
              <button
                type="submit"
                disabled={accepting}
                className="min-h-[52px] px-lg rounded-xl bg-primary text-on-primary font-label text-label-md hover:opacity-95 disabled:opacity-60 shrink-0"
              >
                {accepting ? 'Connecting...' : 'Accept invitation'}
              </button>
            </form>
          </section>
        )}

        {loading ? (
          <LoadingState label="Loading family overview..." />
        ) : adults.length === 0 ? (
          <EmptyState
            icon="diversity_1"
            title="No older adults connected yet"
            description="Ask a family member to generate a private invitation code in their SAHAARA account under Family & Consent, then enter it above."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg lg:gap-xl items-start">
            {/* Loved Ones List */}
            <section className="lg:col-span-5 flex flex-col gap-md">
              <h2 className="font-headline text-headline-sm text-on-surface">Connected people</h2>

              {adults.map((adult) => {
                const badge = statusBadgeProps(adult);
                const isSelected = selectedAdult?.connection_id === adult.connection_id;
                const hasHelp =
                  adult.latest?.needs_help === 'yes' || adult.latest?.needs_help === 'urgent';
                const cardBorder = isSelected
                  ? 'lg:border-2 lg:border-primary'
                  : hasHelp
                    ? 'border-accent'
                    : 'border-outline-variant';

                return (
                  <article
                    key={adult.connection_id}
                    className={`p-md rounded-card bg-surface-container border ${cardBorder} flex flex-col gap-sm transition-colors`}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedId(adult.connection_id);
                        setConfirmDisconnectId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(adult.connection_id);
                          setConfirmDisconnectId(null);
                        }
                      }}
                      className="flex items-start justify-between gap-sm cursor-pointer rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <div className="flex items-center gap-sm min-w-0">
                        <AvatarInitials name={adult.name} size="lg" tone={avatarToneFor(adult)} />
                        <div className="flex flex-col min-w-0">
                          <h3 className="font-title text-title-lg text-on-surface truncate">
                            {adult.name}
                          </h3>
                          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                            Deadline {formatTime24To12(adult.deadline)}
                          </span>
                        </div>
                      </div>
                      <StatusBadge variant={badge.variant} icon={badge.icon}>
                        {badge.label}
                      </StatusBadge>
                    </div>

                    <p className="font-body text-body-md text-on-surface">
                      {adult.latest ? (
                        <>
                          Feeling <strong>{MOOD_LABELS[adult.latest.mood] || adult.latest.mood}</strong>{' '}
                          · {formatTimestampDateTime(adult.latest.submitted_at, user?.timezone)}
                          {adult.latest.note ? ` · “${adult.latest.note}”` : ''}
                        </>
                      ) : (
                        <span className="text-on-surface-variant">
                          No check-in shared since linking yet.
                        </span>
                      )}
                    </p>

                    <div className="pt-xs border-t border-outline-variant flex items-center gap-xs lg:hidden">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(adult.connection_id);
                          setMobileDetailOpen(true);
                          setConfirmDisconnectId(null);
                        }}
                        className="flex-1 min-h-[48px] rounded-xl border border-outline-variant bg-surface text-on-surface font-label text-label-sm inline-flex items-center justify-center hover:bg-secondary"
                      >
                        View details
                      </button>
                    </div>
                  </article>
                );
              })}

              <p className="font-body text-body-sm text-on-surface-variant">
                Note: &ldquo;Checked in&rdquo; means a check-in was submitted, not that someone is medically well or safe. Alerts are in-app prompts only—refresh to check for updates.
              </p>
            </section>

            {/* Desktop Detail Panel */}
            {selectedAdult && (
              <section className="hidden lg:flex lg:col-span-7 p-lg rounded-card bg-surface-container border border-outline-variant flex-col gap-lg sticky top-xl">
                <PersonDetailContent
                  adult={selectedAdult}
                  timezone={user?.timezone}
                  confirmDisconnectId={confirmDisconnectId}
                  disconnectingId={disconnectingId}
                  onRequestDisconnect={() => setConfirmDisconnectId(selectedAdult.connection_id)}
                  onCancelDisconnect={() => setConfirmDisconnectId(null)}
                  onConfirmDisconnect={() => handleDisconnect(selectedAdult.connection_id)}
                />
              </section>
            )}
          </div>
        )}
      </main>

      {/* Mobile Detail Modal */}
      {mobileDetailOpen && selectedAdult && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-on-surface/40 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={`Details for ${selectedAdult.name}`}
        >
          <div className="w-full max-w-[480px] max-h-[85vh] overflow-y-auto bg-surface-container rounded-t-2xl border-t border-outline-variant p-page-margin flex flex-col gap-md">
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  setMobileDetailOpen(false);
                  setConfirmDisconnectId(null);
                }}
                aria-label="Close details"
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border border-outline-variant inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <PersonDetailContent
              adult={selectedAdult}
              timezone={user?.timezone}
              confirmDisconnectId={confirmDisconnectId}
              disconnectingId={disconnectingId}
              onRequestDisconnect={() => setConfirmDisconnectId(selectedAdult.connection_id)}
              onCancelDisconnect={() => setConfirmDisconnectId(null)}
              onConfirmDisconnect={() => handleDisconnect(selectedAdult.connection_id)}
            />
          </div>
        </div>
      )}
    </AppShell>
  );
}

function PersonDetailContent({
  adult,
  timezone,
  confirmDisconnectId,
  disconnectingId,
  onRequestDisconnect,
  onCancelDisconnect,
  onConfirmDisconnect,
}) {
  const badge = statusBadgeProps(adult);
  const recentAlerts = (adult.alerts || []).slice(0, 5);

  return (
    <>
      <div className="flex items-center justify-between gap-md pb-md border-b border-outline-variant">
        <div className="flex items-center gap-md min-w-0">
          <AvatarInitials name={adult.name} size="xl" tone={avatarToneFor(adult)} />
          <div className="flex flex-col min-w-0">
            <h2 className="font-headline text-headline-md text-on-surface truncate">
              {adult.name}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant tabular-nums">
              Daily deadline {formatTime24To12(adult.deadline)} · {adult.day}
            </p>
          </div>
        </div>
        <StatusBadge variant={badge.variant} icon={badge.icon}>
          {badge.label}
        </StatusBadge>
      </div>

      {adult.latest ? (
        <>
          <div className="grid grid-cols-2 gap-md">
            <div className="p-md rounded-card bg-surface border border-outline-variant flex flex-col gap-2xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                Latest check-in
              </span>
              <span className="font-title text-title-md text-on-surface tabular-nums">
                {formatTimestampDateTime(adult.latest.submitted_at, timezone)}
              </span>
            </div>
            <div className="p-md rounded-card bg-surface border border-outline-variant flex flex-col gap-2xs">
              <span className="font-label text-label-sm text-on-surface-variant">Feeling</span>
              <span className="font-title text-title-md text-primary">
                {MOOD_LABELS[adult.latest.mood] || adult.latest.mood}
              </span>
            </div>
            <div className="p-md rounded-card bg-surface border border-outline-variant flex flex-col gap-2xs">
              <span className="font-label text-label-sm text-on-surface-variant">Routine</span>
              <span className="font-title text-title-md text-on-surface">
                {ROUTINE_LABELS[adult.latest.routine] || adult.latest.routine}
              </span>
            </div>
            <div className="p-md rounded-card bg-surface border border-outline-variant flex flex-col gap-2xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                Help needed
              </span>
              <span className="font-title text-title-md text-on-surface">
                {HELP_SHORT_LABELS[adult.latest.needs_help] || adult.latest.needs_help}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-xs">
            <h3 className="font-label text-label-md text-on-surface">Personal note</h3>
            <p className="p-md rounded-card bg-surface border border-outline-variant font-body text-body-lg text-on-surface break-words">
              {adult.latest.note || 'No note shared with this check-in.'}
            </p>
          </div>
        </>
      ) : (
        <div className="p-md rounded-card bg-surface border border-outline-variant">
          <p className="font-body text-body-md text-on-surface-variant">
            No check-in has been submitted since this connection was approved. Earlier history is never shared.
          </p>
        </div>
      )}

      {/* Recent alerts summary */}
      <div className="flex flex-col gap-xs">
        <div className="flex items-center justify-between">
          <h3 className="font-label text-label-md text-on-surface">Recent alerts</h3>
          <Link to="/caregiver/alerts" className="font-label text-label-sm text-primary underline">
            View all alerts
          </Link>
        </div>
        {recentAlerts.length === 0 ? (
          <p className="font-body text-body-sm text-on-surface-variant">No alerts yet.</p>
        ) : (
          <div className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant">
            {recentAlerts.map((al) => (
              <div key={al.id} className="py-sm flex items-center justify-between gap-sm">
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-surface">
                    {ALERT_KIND_LABELS[al.kind] || al.kind}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    {al.day}
                  </span>
                </div>
                <StatusBadge
                  variant={al.resolved_at ? 'success' : al.acknowledged_at ? 'neutral' : 'warning'}
                  icon={false}
                >
                  {al.resolved_at ? 'Resolved' : al.acknowledged_at ? 'Acknowledged' : 'Open'}
                </StatusBadge>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Disconnect */}
      <div className="pt-sm border-t border-outline-variant">
        {confirmDisconnectId === adult.connection_id ? (
          <ConfirmInline
            message={`Disconnect from ${adult.name}? You will immediately lose access to future check-ins and alerts from them.`}
            confirmLabel="Disconnect"
            busy={disconnectingId === adult.connection_id}
            onCancel={onCancelDisconnect}
            onConfirm={onConfirmDisconnect}
          />
        ) : (
          <button
            type="button"
            onClick={onRequestDisconnect}
            className="min-h-[48px] px-md rounded-xl border border-outline-variant text-error font-label text-label-sm hover:bg-error-container transition-colors"
          >
            Disconnect from {adult.name}
          </button>
        )}
      </div>
    </>
  );
}
