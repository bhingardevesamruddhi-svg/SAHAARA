import { useState } from 'react';
import { Link } from 'react-router-dom';
import roleElderly from '../assets/images/role-elderly.png';
import roleCaregiver from '../assets/images/role-caregiver.png';
import { usePrefs } from '../context/PrefsContext.jsx';

export function RoleSelectionPage() {
  const { t } = usePrefs();
  const [role, setRole] = useState('older_adult');

  return (
    <div className="min-h-screen w-full max-w-[390px] sm:max-w-[680px] mx-auto px-page-margin py-lg flex flex-col justify-between gap-lg">
      <header className="flex items-center justify-between">
        <Link
          to="/onboarding/language"
          aria-label="Back to Language Selection"
          className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-full bg-surface-container border border-outline-variant text-on-surface inline-flex items-center justify-center hover:bg-secondary transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[22px]">arrow_back</span>
        </Link>
        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">Step 2 of 3</span>
      </header>

      <main className="flex-1 flex flex-col gap-lg">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            {t.whoForTitle}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">{t.whoForSub}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md" role="radiogroup" aria-label={t.whoForTitle}>
          <button
            type="button"
            role="radio"
            aria-checked={role === 'older_adult'}
            onClick={() => setRole('older_adult')}
            className={`w-full text-left bg-surface-container rounded-card overflow-hidden transition-all duration-state-change ease-state-change active:scale-[0.99] ${
              role === 'older_adult'
                ? 'border-2 border-primary'
                : 'border border-outline-variant hover:border-primary'
            }`}
          >
            <img
              src={roleElderly}
              alt="Serene Indian woman smiling on a sunlit verandah"
              className="w-full h-36 sm:h-44 object-cover"
            />
            <div className="p-md flex items-center justify-between gap-sm">
              <div className="flex flex-col gap-xs">
                <span className="font-title text-title-lg text-on-surface">{t.roleSelf}</span>
                <span className="font-body text-body-md text-on-surface-variant">{t.roleSelfSub}</span>
              </div>
              <span
                className={`material-symbols-outlined text-[26px] shrink-0 ${
                  role === 'older_adult' ? 'text-primary icon-filled' : 'text-outline'
                }`}
                aria-hidden="true"
              >
                {role === 'older_adult' ? 'check_circle' : 'radio_button_unchecked'}
              </span>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={role === 'caregiver'}
            onClick={() => setRole('caregiver')}
            className={`w-full text-left bg-surface-container rounded-card overflow-hidden transition-all duration-state-change ease-state-change active:scale-[0.99] ${
              role === 'caregiver'
                ? 'border-2 border-primary'
                : 'border border-outline-variant hover:border-primary'
            }`}
          >
            <img
              src={roleCaregiver}
              alt="Indian adult smiling warmly while checking in on family"
              className="w-full h-36 sm:h-44 object-cover"
            />
            <div className="p-md flex items-center justify-between gap-sm">
              <div className="flex flex-col gap-xs">
                <span className="font-title text-title-lg text-on-surface">{t.roleCaregiver}</span>
                <span className="font-body text-body-md text-on-surface-variant">{t.roleCaregiverSub}</span>
              </div>
              <span
                className={`material-symbols-outlined text-[26px] shrink-0 ${
                  role === 'caregiver' ? 'text-primary icon-filled' : 'text-outline'
                }`}
                aria-hidden="true"
              >
                {role === 'caregiver' ? 'check_circle' : 'radio_button_unchecked'}
              </span>
            </div>
          </button>
        </div>
      </main>

      <footer className="pb-sm">
        <Link
          to={`/auth?mode=register&role=${role}`}
          className="w-full min-h-[52px] px-lg rounded-lg bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm hover:opacity-95 transition-opacity duration-state-change"
        >
          <span>{t.continueBtn}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </footer>
    </div>
  );
}
