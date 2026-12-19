const VARIANT_CLASSES = {
  success: 'bg-success-container text-on-success-container',
  accent: 'bg-accent-container text-on-accent-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
  neutral: 'bg-secondary text-on-secondary',
  outline: 'bg-surface border border-outline-variant text-on-surface-variant',
};

const ICON_BY_VARIANT = {
  success: 'check_circle',
  accent: 'priority_high',
  warning: 'schedule',
  error: 'warning',
  neutral: 'hourglass_empty',
};

export function StatusBadge({ variant = 'neutral', icon, children, pill = false, className = '' }) {
  const resolvedIcon = icon === false ? null : icon || ICON_BY_VARIANT[variant] || null;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 ${pill ? 'rounded-full' : 'rounded-tag'} font-label text-label-sm shrink-0 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral} ${className}`}
    >
      {resolvedIcon && (
        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
