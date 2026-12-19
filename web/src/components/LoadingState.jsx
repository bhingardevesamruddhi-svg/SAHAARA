export function LoadingState({ label = 'Loading your updates...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="py-xl px-md flex flex-col items-center justify-center gap-sm text-center"
    >
      <div className="w-8 h-8 rounded-full border-2 border-outline-variant border-t-primary animate-spin" aria-hidden="true" />
      <p className="font-body text-body-md text-on-surface-variant">{label}</p>
    </div>
  );
}
