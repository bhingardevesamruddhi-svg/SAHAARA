export function ConfirmInline({
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  busy = false,
  tone = 'error',
  onConfirm,
  onCancel,
}) {
  const containerClass =
    tone === 'error'
      ? 'bg-error-container border-error text-on-error-container'
      : 'bg-warning-container border-warning text-on-warning-container';
  const confirmClass =
    tone === 'error' ? 'bg-error text-on-error' : 'bg-primary text-on-primary';

  return (
    <div className={`p-sm rounded-input border flex flex-col gap-xs ${containerClass}`} role="alertdialog" aria-label={confirmLabel}>
      <p className="font-body text-body-sm">{message}</p>
      <div className="flex gap-xs">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="flex-1 min-h-[48px] px-md rounded-xl bg-surface-container border border-outline-variant text-on-surface font-label text-label-sm hover:bg-secondary disabled:opacity-60"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className={`flex-1 min-h-[48px] px-md rounded-xl font-label text-label-sm hover:opacity-95 disabled:opacity-60 ${confirmClass}`}
        >
          {busy ? 'Working...' : confirmLabel}
        </button>
      </div>
    </div>
  );
}
