import { getInitials } from '../utils/format.js';

const TONES = {
  primary: 'bg-primary-container text-on-primary-container border-outline-variant',
  accent: 'bg-accent-container text-on-accent-container border-accent/40',
  secondary: 'bg-secondary-container text-on-secondary-container border-outline-variant',
  warning: 'bg-warning-container text-on-warning-container border-warning/40',
  error: 'bg-error-container text-on-error-container border-error/40',
};

const SIZES = {
  sm: 'w-11 h-11 text-label-sm',
  md: 'w-12 h-12 text-label-md',
  lg: 'w-14 h-14 text-title-md',
  xl: 'w-16 h-16 text-title-lg',
};

export function AvatarInitials({ name, tone = 'primary', size = 'md', className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-full border inline-flex items-center justify-center font-title font-semibold shrink-0 select-none ${TONES[tone] || TONES.primary} ${SIZES[size] || SIZES.md} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
