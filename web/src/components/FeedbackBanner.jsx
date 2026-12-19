export function FeedbackBanner({ type = 'info', title, message, onDismiss, children, className = '' }) {
  if (!message && !children) return null;

  const styles = {
    error: 'bg-error-container border-error text-on-error-container',
    success: 'bg-success-container border-primary text-on-success-container',
    warning: 'bg-warning-container border-warning text-on-warning-container',
    accent: 'bg-accent-container border-accent text-on-accent-container',
    info: 'bg-surface-container border-outline-variant text-on-surface',
  };

  const icons = {
    error: 'error',
    success: 'check_circle',
    warning: 'info',
    accent: 'priority_high',
    info: 'info',
  };

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className={`p-md rounded-card border flex items-start justify-between gap-sm ${styles[type] || styles.info} ${className}`}
    >
      <div className="flex items-start gap-xs flex-1 min-w-0">
        <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5 icon-filled" aria-hidden="true">
          {icons[type] || 'info'}
        </span>
        <div className="flex flex-col gap-2xs min-w-0">
          {title && <span className="font-title text-title-md">{title}</span>}
          {message && <p className="font-body text-body-md break-words">{message}</p>}
          {children}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full inline-flex items-center justify-center hover:bg-black/5 shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      )}
    </div>
  );
}
