export function EmptyState({ icon = 'inbox', title, description, action, className = '' }) {
  return (
    <div
      className={`p-lg rounded-card bg-surface-container border border-outline-variant flex flex-col items-center text-center gap-sm ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-secondary inline-flex items-center justify-center text-primary">
        <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="flex flex-col gap-2xs max-w-sm">
        <h3 className="font-headline text-headline-sm text-on-surface">{title}</h3>
        {description && <p className="font-body text-body-md text-on-surface-variant">{description}</p>}
      </div>
      {action && <div className="pt-xs w-full sm:w-auto">{action}</div>}
    </div>
  );
}
