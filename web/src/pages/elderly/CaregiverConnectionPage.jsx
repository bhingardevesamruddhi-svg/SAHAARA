import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import familyPhoto from '../../assets/images/family-connection.png';
import { sahaara } from '../../api.mjs';
import { useAuth } from '../../context/AuthContext.jsx';
import { AppShell } from '../../components/AppShell.jsx';
import { AvatarInitials } from '../../components/AvatarInitials.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { FeedbackBanner } from '../../components/FeedbackBanner.jsx';
import { LoadingState } from '../../components/LoadingState.jsx';
import { ConfirmInline } from '../../components/ConfirmInline.jsx';
import { formatExpiry, formatTimestampDateTime } from '../../utils/format.js';

export function CaregiverConnectionPage() {
  const { user } = useAuth();
  const [connections, setConnections] = useState([]);
  const [invitation, setInvitation] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [confirmRevokeId, setConfirmRevokeId] = useState(null);
  const [revokingId, setRevokingId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await sahaara.adultDashboard();
      setConnections(data.connections || []);
    } catch (err) {
      setError(err.message || 'Could not load connected caregivers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreateInvite() {
    setError('');
    setFeedback('');
    setCopied(false);
    setCreatingInvite(true);
    try {
      const data = await sahaara.invite();
      setInvitation(data);
      setFeedback('One-time invitation created. Share it privately with someone you trust.');
    } catch (err) {
      setError(err.message || 'Could not create invitation.');
    } finally {
      setCreatingInvite(false);
    }
  }

  async function handleCopy() {
    if (!invitation?.code) return;
    try {
      await navigator.clipboard.writeText(invitation.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy automatically. Select the code and copy it manually.');
    }
  }

  async function handleRevoke(id) {
    setError('');
    setFeedback('');
    setRevokingId(id);
    try {
      await sahaara.disconnect(id);
      setConfirmRevokeId(null);
      setFeedback('Access revoked. They will no longer receive your updates.');
      await load();
    } catch (err) {
      setError(err.message || 'Could not revoke access.');
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <AppShell>
      <main className="w-full max-w-[390px] sm:max-w-[600px] lg:max-w-[760px] mx-auto px-page-margin lg:px-xl pt-lg lg:pt-xl pb-lg flex flex-col gap-lg">
        <header className="flex items-center justify-between">
          <Link
            to="/home"
            aria-label="Go back"
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-surface-container border border-outline-variant text-on-surface inline-flex items-center justify-center hover:bg-secondary"
          >
            <span className="material-symbols-outlined text-[22px]">arrow_back</span>
          </Link>
          <span className="font-label text-label-sm text-primary">Consent &amp; family</span>
        </header>

        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            Stay connected, on your terms
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Only people you approve can see check-ins submitted after linking. Sharing is completely voluntary.
          </p>
        </div>

        {/* Editorial Photography */}
        <div className="rounded-card overflow-hidden border border-outline-variant aspect-[16/10] max-h-[260px]">
          <img
            src={familyPhoto}
            alt="Indian family smiling together at home"
            className="w-full h-full object-cover"
          />
        </div>

        {error && <FeedbackBanner type="error" message={error} onDismiss={() => setError('')} />}
        {feedback && (
          <FeedbackBanner type="success" message={feedback} onDismiss={() => setFeedback('')} />
        )}

        {/* Invitation Generator */}
        <section className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col gap-sm">
          <div className="flex items-center justify-between gap-sm flex-wrap">
            <span className="font-label text-label-md text-on-surface">Caregiver invite code</span>
            <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
              {invitation
                ? formatExpiry(invitation.expires_at, user?.timezone)
                : 'Single-use · Expires in 24h'}
            </span>
          </div>

          {invitation ? (
            <div className="p-sm rounded-input bg-surface border border-outline-variant flex flex-col sm:flex-row sm:items-center gap-sm">
              <input
                type="text"
                readOnly
                value={invitation.code}
                aria-label="Invitation code"
                onFocus={(e) => e.target.select()}
                className="flex-1 min-h-[48px] px-sm bg-transparent border-0 font-mono text-body-md text-primary tabular-nums focus:ring-0"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[48px] px-md rounded-xl bg-primary text-on-primary font-label text-label-sm inline-flex items-center justify-center gap-1 shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          ) : (
            <p className="font-body text-body-md text-on-surface-variant">
              Generate a private single-use invitation code for a family member or caregiver to enter in their account.
            </p>
          )}

          <button
            type="button"
            disabled={creatingInvite}
            onClick={handleCreateInvite}
            className="min-h-[48px] px-md rounded-xl border border-primary bg-primary-container text-on-primary-container font-label text-label-md hover:opacity-95 disabled:opacity-60 inline-flex items-center justify-center gap-xs"
          >
            <span className="material-symbols-outlined text-[20px]">add_link</span>
            <span>
              {creatingInvite
                ? 'Creating...'
                : invitation
                  ? 'Generate new invitation'
                  : 'Create invitation'}
            </span>
          </button>

          <p className="font-body text-body-sm text-on-surface-variant">
            Shares check-ins submitted <strong>after</strong> linking (mood, routine status, help needed, and optional note). No earlier check-in history is shared. Creating a new code invalidates any unused previous code.
          </p>
        </section>

        {/* Connected Profiles */}
        <section className="flex flex-col gap-sm">
          <h2 className="font-headline text-headline-sm text-on-surface">Connected family</h2>

          {loading ? (
            <LoadingState label="Loading connections..." />
          ) : connections.length === 0 ? (
            <div className="p-md rounded-card bg-surface-container border border-outline-variant">
              <p className="font-body text-body-md text-on-surface-variant">
                No caregivers are connected yet. When someone accepts your invitation code, they will appear here.
              </p>
            </div>
          ) : (
            connections.map((c) => (
              <article
                key={c.id}
                className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col gap-sm"
              >
                <div className="flex items-center justify-between gap-sm">
                  <div className="flex items-center gap-sm min-w-0">
                    <AvatarInitials name={c.name} tone="primary" size="md" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-title-md text-on-surface truncate">
                        {c.name}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        Connected {formatTimestampDateTime(c.started_at, user?.timezone)}
                      </span>
                    </div>
                  </div>
                  <StatusBadge variant="success" icon={false}>
                    Active
                  </StatusBadge>
                </div>

                {confirmRevokeId === c.id ? (
                  <ConfirmInline
                    message={`Remove ${c.name} from receiving your future check-ins and alerts? Previously seen information cannot be recalled.`}
                    confirmLabel="Confirm revoke"
                    busy={revokingId === c.id}
                    onCancel={() => setConfirmRevokeId(null)}
                    onConfirm={() => handleRevoke(c.id)}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmRevokeId(c.id)}
                    className="min-h-[48px] w-full rounded-xl border border-outline-variant text-error font-label text-label-sm hover:bg-error-container transition-colors"
                  >
                    Revoke access
                  </button>
                )}
              </article>
            ))
          )}
        </section>

        <Link
          to="/home"
          className="w-full min-h-[52px] rounded-xl bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center hover:opacity-95"
        >
          Continue to home
        </Link>
      </main>
    </AppShell>
  );
}
