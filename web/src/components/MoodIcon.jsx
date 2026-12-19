export function MoodIcon({ mood, className = 'w-9 h-9' }) {
  if (mood === 'good') {
    return (
      <svg className={`${className} text-primary`} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="14" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="13.5" cy="14.5" r="1.3" fill="currentColor" />
        <circle cx="22.5" cy="14.5" r="1.3" fill="currentColor" />
        <path
          d="M12.5 21C14 23.2 16 24.2 18 24.2C20 24.2 22 23.2 23.5 21"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (mood === 'okay') {
    return (
      <svg className={`${className} text-on-surface-variant`} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="14" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="13.5" cy="14.5" r="1.3" fill="currentColor" />
        <circle cx="22.5" cy="14.5" r="1.3" fill="currentColor" />
        <path d="M13 22H23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className={`${className} text-accent`} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="14" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="13.5" cy="14.5" r="1.3" fill="currentColor" />
      <circle cx="22.5" cy="14.5" r="1.3" fill="currentColor" />
      <path
        d="M13 23.5C14.3 21.8 16 21 18 21C20 21 21.7 21.8 23 23.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
