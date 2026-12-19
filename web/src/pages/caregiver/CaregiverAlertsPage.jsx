import { useCallback, useEffect, useMemo, useState } from 'react';
import { sahaara } from '../../api.mjs';
import { useAuth } from '../../context/AuthContext.jsx';
import { AppShell } from '../../components/AppShell.jsx';
import { AvatarInitials } from '../../components/AvatarInitials.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { FeedbackBanner } from '../../components/FeedbackBanner.jsx';
import { LoadingState } from '../../components/LoadingState.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { ALERT_KIND_LABELS, formatDayShort, formatTimestampDateTime } from '../../utils/format.js';

function alertDescription(alert) {
  if (alert.kind === 'urgent_concern') {
    return 'Urgent help was requested in this daily check-in. Please reach out directly—this app does not dispatch emergency services.';
  }
  if (alert.kind === 'reported_concern') {
    return 'Reported feeling not well or asked for a check-in.';
  }
  if (alert.resolved_at) {
    return 'Missed check-in was later resolved when a check-in was submitted for that day.';
  }
  return 'No check-in was submitted by the daily deadline.';
}

function alertCardStyle(alert) {
  if (alert.resolved_at) return 'border-outline-variant opacity-90';
  if (alert.kind === 'urgent_concern') return 'border-error';
  if (alert.kind === 'reported_concern') return 'border-accent';
  return 'border-warning';
}

function alertBadgeProps(alert) {
  if (alert.resolved_at) return { variant: 'success', label: 'Resolved', icon: 'check_circle' };
  if (alert.kind === 'urgent_concern')
    return { variant: 'error', label: ALERT_KIND_LABELS.urgent_concern, icon: 'error' };
  if (alert.kind === 'reported_concern')
    return {
      variant: 'accent',
      label: ALERT_KIND_LABELS.reported_concern,
      icon: 'priority_high',
    };
  return { variant: 'warning', label: ALERT_KIND_LABELS.missed_checkin, icon: 'schedule' };
}

export function CaregiverAlertsPage() {
  const { user } = useAuth();
  const [adults, setAdults] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'open' | 'acknowledged' | 'resolved'
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyAlertId, setBusyAlertId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    setError('');
    if (isRefresh) setRefreshing(true);
    try {
      const data = await sahaara.caregiverDashboard();
      setAdults(data.adults || []);
    } catch (err) {
      setError(err.message || 'Could not load alerts.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAcknowledge(alertId) {
    setError('');
    setBusyAlertId(alertId);
    try {
      await sahaara.acknowledge(alertId);
      await load(true);
    } catch (err) {
      setError(err.message || 'Could not acknowledge alert.');
    } finally {
      setBusyAlertId(null);
    }
  }

  const allAlerts = useMemo(() => {
    const items = [];
    for (const adult of adults) {
      for (const al of adult.alerts || []) {
        items.push({ ...al, adultName: adult.name });
      }
    }
    return items.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  }, [adults]);

  const openCount = allAlerts.filter((a) => !a.acknowledged_at && !a.resolved_at).length;

  const filtered = useMemo(() => {
    if (filter === 'open') return allAlerts.filter((a) => !a.acknowledged_at && !a.resolved_at);
    if (filter === 'acknowledged') return allAlerts.filter((a) => Boolean(a.acknowledged_at));
    if (filter === 'resolved') return allAlerts.filter((a) => Boolean(a.resolved_at));
    return allAlerts;
  }, [allAlerts, filter]);

  return (
    <AppShell openAlertCount={openCount}>
      <main className="w-full max-w-[390px] sm:max-w-[680px] lg:max-w-[920px] mx-auto px-page-margin lg:px-xl pt-lg lg:pt-xl flex flex-col gap-md lg:gap-lg">
        <header className="pb-md border-b border-outline-variant flex items-center justify-between gap-sm">
          <div className="flex flex-col gap-2xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              Caregiver updates
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface">Alerts</h1>
          </div>
          <div className="flex items-center gap-xs">
            <span className="px-sm py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm tabular-nums">
              {openCount} open
            </span>
            <button
              type="button"
              disabled={refreshing}
              onClick={() => load(true)}
              aria-label="Refresh alerts"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-outline-variant bg-surface-container inline-flex items-center justify-center hover:bg-secondary disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]">refresh</span>
            </button>
          </div>
        </header>

        <p className="font-body text-body-sm text-on-surface-variant">
          Acknowledging records that you reviewed the prompt; it does not resolve a concern or replace contacting the person directly. Concern alerts remain in history even if a check-in is edited later.
        </p>

        {error && <FeedbackBanner type="error" message={error} onDismiss={() => setError('')} />}

        {/* Filters */}
        <section className="flex flex-wrap gap-xs" role="tablist" aria-label="Filter alerts">
          {[
            { id: 'all', label: `All (${allAlerts.length})` },
            { id: 'open', label: `Open (${openCount})` },
            {
              id: 'acknowledged',
              label: `Acknowledged (${allAlerts.filter((a) => a.acknowledged_at).length})`,
            },
            {
              id: 'resolved',
              label: `Resolved (${allAlerts.filter((a) => a.resolved_at).length})`,
            },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-[48px] px-md rounded-full font-label text-label-sm transition-colors ${
                filter === f.id
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container border border-outline-variant text-on-surface hover:bg-secondary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </section>

        {loading ? (
          <LoadingState label="Loading alerts..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="notifications_none"
            title={filter === 'all' ? 'No alerts yet' : `No ${filter} alerts`}
            description={
              adults.length === 0
                ? 'Connect with an older adult to receive missed check-in and concern prompts here.'
                : 'You are all caught up. Refresh this page to check for newly generated prompts.'
            }
          />
        ) : (
          <section className="flex flex-col gap-sm">
            {filtered.map((alert) => {
              const badge = alertBadgeProps(alert);
              const busy = busyAlertId === alert.id;
              return (
                <article
                  key={alert.id}
                  className={`p-md rounded-card bg-surface-container border ${alertCardStyle(alert)} flex flex-col gap-sm`}
                >
                  <div className="flex items-start justify-between gap-sm">
                    <div className="flex items-center gap-sm min-w-0">
                      <AvatarInitials
                        name={alert.adultName}
                        size="sm"
                        tone={
                          alert.resolved_at
                            ? 'primary'
                            : alert.kind === 'urgent_concern'
                              ? 'error'
                              : alert.kind === 'reported_concern'
                                ? 'accent'
                                : 'warning'
                        }
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-title-md text-on-surface truncate">
                          {alert.adultName}
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          {formatDayShort(alert.day)} ·{' '}
                          {formatTimestampDateTime(alert.created_at, user?.timezone)}
                        </span>
                      </div>
                    </div>
                    <StatusBadge variant={badge.variant} icon={badge.icon}>
                      {badge.label}
                    </StatusBadge>
                  </div>

                  <p className="font-body text-body-md text-on-surface">{alertDescription(alert)}</p>

                  <div className="pt-xs border-t border-outline-variant flex items-center justify-between gap-sm flex-wrap">
                    {alert.acknowledged_at ? (
                      <span className="font-label text-label-sm text-on-surface-variant tabular-nums inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[18px] text-primary">
                          done_all
                        </span>
                        Acknowledged {formatTimestampDateTime(alert.acknowledged_at, user?.timezone)}
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleAcknowledge(alert.id)}
                        className="flex-1 sm:flex-none min-h-[48px] px-lg rounded-xl border border-primary bg-surface text-primary font-label text-label-sm hover:bg-primary-container disabled:opacity-60"
                      >
                        {busy ? 'Saving...' : 'Acknowledge'}
                      </button>
                    )}

                    {alert.resolved_at && (
                      <span className="font-label text-label-sm text-primary tabular-nums">
                        Resolved {formatTimestampDateTime(alert.resolved_at, user?.timezone)}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </AppShell>
  );
}
