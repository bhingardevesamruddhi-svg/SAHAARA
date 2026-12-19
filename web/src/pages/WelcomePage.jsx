import { Link } from 'react-router-dom';
import welcomeHero from '../assets/images/welcome-hero.png';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { usePrefs } from '../context/PrefsContext.jsx';

export function WelcomePage() {
  const { t } = usePrefs();

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center">
      <div className="w-full max-w-[390px] lg:max-w-[1040px] mx-auto min-h-screen lg:min-h-0 flex flex-col justify-between lg:grid lg:grid-cols-12 lg:gap-xl lg:items-center lg:px-xl lg:py-xl">
        {/* Mobile Header */}
        <header className="px-page-margin pt-lg pb-md flex items-center justify-between lg:hidden">
          <BrandLogo size="lg" />
          <span className="font-label text-label-sm text-on-surface-variant">Daily Care</span>
        </header>

        {/* Hero Photography */}
        <div className="w-full overflow-hidden border-y border-outline-variant lg:col-span-6 lg:border lg:rounded-card lg:order-2">
          <img
            src={welcomeHero}
            alt="Elderly Indian couple sharing morning tea together in a sunlit home"
            className="w-full h-[360px] lg:h-[520px] object-cover object-center"
          />
        </div>

        {/* Copy & Actions */}
        <div className="flex-1 lg:col-span-6 lg:order-1 flex flex-col justify-between lg:justify-center lg:gap-xl">
          <div className="hidden lg:flex items-center justify-between">
            <BrandLogo size="lg" />
            <span className="font-label text-label-sm text-on-surface-variant">Daily Care</span>
          </div>

          <main className="px-page-margin pt-lg lg:p-0 flex flex-col gap-sm">
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
              {t.tagline}
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              A quiet daily check-in and routine companion for older adults living independently—and the families who love them.
            </p>
            <p className="font-body text-body-sm text-on-surface-variant pt-xs">
              SAHAARA is a communication aid, not a medical diagnosis or emergency monitoring service. Use fictional data while testing.
            </p>
          </main>

          <footer className="px-page-margin py-lg lg:p-0 flex flex-col gap-sm">
            <Link
              to="/onboarding/language"
              className="w-full min-h-[52px] px-lg rounded-lg bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm hover:opacity-95 active:scale-[0.99] transition-all duration-state-change ease-state-change"
            >
              <span>{t.getStarted}</span>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_forward
              </span>
            </Link>

            <Link
              to="/auth?mode=signin"
              className="w-full min-h-[52px] px-lg rounded-lg bg-transparent border border-outline-variant text-on-surface font-label text-label-lg inline-flex items-center justify-center hover:bg-secondary transition-colors duration-state-change ease-state-change"
            >
              <span>{t.signIn}</span>
            </Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
