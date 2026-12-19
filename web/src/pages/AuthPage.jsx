import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { usePrefs } from '../context/PrefsContext.jsx';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { t } = usePrefs();

  const initialMode = params.get('mode') === 'signin' ? 'signin' : 'register';
  const paramRole = params.get('role');
  const initialRole = paramRole === 'caregiver' ? 'caregiver' : 'older_adult';

  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(params.get('mode') === 'signin' ? 'signin' : 'register');
    if (params.get('role') === 'caregiver' || params.get('role') === 'older_adult') {
      setRole(params.get('role'));
    }
  }, [params]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setFieldErrors({});
    setServerError('');
    const next = new URLSearchParams(params);
    next.set('mode', nextMode);
    setParams(next, { replace: true });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const errors = {};

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (mode === 'register' && !trimmedName) {
      errors.name = 'Please enter your full name.';
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (mode === 'register' && (password.length < 10 || password.length > 128)) {
      errors.password = 'Password must contain 10–128 characters.';
    }
    if (mode === 'signin' && !password) {
      errors.password = 'Please enter your password.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      if (mode === 'register') {
        const user = await register({
          name: trimmedName,
          email: trimmedEmail,
          password,
          role,
        });
        if (user.role === 'caregiver') {
          navigate('/caregiver', { replace: true });
        } else {
          navigate('/onboarding/personalise', { replace: true });
        }
      } else {
        const user = await login({ email: trimmedEmail, password });
        navigate(user.role === 'caregiver' ? '/caregiver' : '/home', { replace: true });
      }
    } catch (err) {
      setServerError(err.message || 'Could not complete your request.');
    } finally {
      setSubmitting(false);
    }
  }

  const isReg = mode === 'register';

  return (
    <div className="min-h-screen w-full max-w-[390px] sm:max-w-[460px] mx-auto px-page-margin py-lg flex flex-col gap-lg">
      <header className="flex items-center justify-between">
        <Link
          to={isReg ? '/onboarding/role' : '/'}
          aria-label="Go back"
          className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-full bg-surface-container border border-outline-variant text-on-surface inline-flex items-center justify-center hover:bg-secondary transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[22px]">arrow_back</span>
        </Link>
        <BrandLogo size="sm" />
      </header>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 border-b border-outline-variant" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={isReg}
          onClick={() => switchMode('register')}
          className={`min-h-[48px] border-b-2 font-label text-label-lg transition-colors duration-state-change ${
            isReg
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          Create Account
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isReg}
          onClick={() => switchMode('signin')}
          className={`min-h-[48px] border-b-2 font-label text-label-lg transition-colors duration-state-change ${
            !isReg
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          {t.signIn}
        </button>
      </div>

      <main className="flex-1 flex flex-col gap-lg">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">
            {isReg ? t.createAccountHeading : t.welcomeBack}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            {isReg
              ? 'Simple, distraction-free sign up. Use fictional details while testing.'
              : 'Sign in with your email and password.'}
          </p>
        </div>

        {serverError && (
          <FeedbackBanner type="error" message={serverError} onDismiss={() => setServerError('')} />
        )}

        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-md">
          {isReg && (
            <>
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Account role</span>
                <div className="grid grid-cols-2 gap-xs" role="radiogroup" aria-label="Account role">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={role === 'older_adult'}
                    onClick={() => setRole('older_adult')}
                    className={`min-h-[48px] px-sm rounded-xl font-label text-label-sm transition-colors ${
                      role === 'older_adult'
                        ? 'border-2 border-primary bg-primary-container text-on-primary-container'
                        : 'border border-outline-variant bg-surface-container text-on-surface'
                    }`}
                  >
                    Older adult
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={role === 'caregiver'}
                    onClick={() => setRole('caregiver')}
                    className={`min-h-[48px] px-sm rounded-xl font-label text-label-sm transition-colors ${
                      role === 'caregiver'
                        ? 'border-2 border-primary bg-primary-container text-on-primary-container'
                        : 'border border-outline-variant bg-surface-container text-on-surface'
                    }`}
                  >
                    Caregiver
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-xs">
                <label htmlFor="input-fullname" className="font-label text-label-md text-on-surface">
                  Full name
                </label>
                <input
                  id="input-fullname"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Demo Adult"
                  className="w-full min-h-[52px] px-md rounded-md bg-surface-container border border-outline text-on-surface font-body text-body-lg placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {fieldErrors.name && (
                  <span className="font-body text-body-sm text-error">{fieldErrors.name}</span>
                )}
              </div>
            </>
          )}

          <div className="flex flex-col gap-xs">
            <label htmlFor="input-email" className="font-label text-label-md text-on-surface">
              Email address
            </label>
            <input
              id="input-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.test"
              className="w-full min-h-[52px] px-md rounded-md bg-surface-container border border-outline text-on-surface font-body text-body-lg placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {fieldErrors.email && (
              <span className="font-body text-body-sm text-error">{fieldErrors.email}</span>
            )}
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor="input-password" className="font-label text-label-md text-on-surface">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="input-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isReg ? 'new-password' : 'current-password'}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isReg ? '10–128 characters' : 'Enter your password'}
                className="w-full min-h-[52px] pl-md pr-14 rounded-md bg-surface-container border border-outline text-on-surface font-body text-body-lg placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1 w-12 h-12 min-h-[48px] min-w-[48px] rounded-md text-on-surface-variant hover:text-primary inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[22px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {fieldErrors.password && (
              <span className="font-body text-body-sm text-error">{fieldErrors.password}</span>
            )}
            {isReg && !fieldErrors.password && (
              <span className="font-body text-body-sm text-on-surface-variant">
                Must be between 10 and 128 characters.
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-sm w-full min-h-[52px] px-lg rounded-lg bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm hover:opacity-95 disabled:opacity-60 transition-opacity duration-state-change"
          >
            <span>{submitting ? 'Please wait...' : isReg ? 'Create Account' : 'Sign In'}</span>
          </button>
        </form>
      </main>

      <footer className="flex items-center justify-center gap-xs text-on-surface-variant pb-sm">
        <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
          lock
        </span>
        <span className="font-body text-body-sm">Private and shared only with your consent.</span>
      </footer>
    </div>
  );
}
