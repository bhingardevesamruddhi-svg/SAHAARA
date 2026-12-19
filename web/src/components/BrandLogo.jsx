export function BrandLogo({ size = 'md', showWordmark = true }) {
  const dim = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-9 h-9' : 'w-8 h-8';
  const textClass =
    size === 'sm'
      ? 'text-[20px] tracking-wide'
      : size === 'lg'
        ? 'text-headline-md tracking-tight'
        : 'text-[22px] tracking-wide';

  return (
    <div className="inline-flex items-center gap-xs">
      <svg
        className={`${dim} shrink-0`}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M18 7C11.9 7 7 11.9 7 18C7 22.1 9.2 25.7 12.6 27.6"
          stroke="#193D32"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M18 29C24.1 29 29 24.1 29 18C29 13.9 26.8 10.3 23.4 8.4"
          stroke="#C97857"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="18" cy="18" r="3" fill="#193D32" />
      </svg>
      {showWordmark && (
        <span className={`font-display ${textClass} text-primary`}>SAHAARA</span>
      )}
    </div>
  );
}
