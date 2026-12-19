import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePrefs } from '../context/PrefsContext.jsx';
import { LANGUAGES, getLangMeta } from '../utils/i18n.js';
import { speakText, stopSpeaking, supportsSpeechSynthesis } from '../utils/speech.js';

export function LanguageSelectionPage() {
  const { language, setLanguage, t } = usePrefs();
  const [playing, setPlaying] = useState(false);
  const [audioNote, setAudioNote] = useState('');

  const selected = getLangMeta(language);
  const canSpeak = supportsSpeechSynthesis();

  useEffect(() => () => stopSpeaking(), []);

  function handlePick(code) {
    stopSpeaking();
    setPlaying(false);
    setAudioNote('');
    setLanguage(code);
  }

  function handlePlayPreview() {
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    setAudioNote('');
    setPlaying(true);
    const started = speakText(selected.previewQuote, {
      lang: selected.speechLang,
      onEnd: () => setPlaying(false),
      onError: (msg) => {
        setPlaying(false);
        setAudioNote(msg);
      },
    });
    if (!started) setPlaying(false);
  }

  return (
    <div className="min-h-screen w-full max-w-[390px] sm:max-w-[480px] mx-auto px-page-margin py-lg flex flex-col justify-between gap-lg">
      <header className="flex items-center justify-between">
        <Link
          to="/"
          aria-label="Back to Welcome"
          className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-full bg-surface-container border border-outline-variant text-on-surface inline-flex items-center justify-center hover:bg-secondary transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[22px]">arrow_back</span>
        </Link>
        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">Step 1 of 3</span>
      </header>

      <main className="flex-1 flex flex-col gap-lg">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            {t.chooseLangTitle}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">{t.chooseLangSub}</p>
        </div>

        <div
          className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant"
          role="radiogroup"
          aria-label="Select language"
        >
          {LANGUAGES.map((lang) => {
            const checked = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => handlePick(lang.code)}
                className={`w-full min-h-[76px] py-md px-sm text-left flex items-center justify-between gap-md transition-colors duration-state-change ${
                  checked ? 'bg-primary-container/60' : 'bg-transparent hover:bg-surface-container-low'
                }`}
              >
                <div className="flex flex-col">
                  <span className="font-title text-title-lg text-on-surface">{lang.nativeName}</span>
                  <span className="font-body text-body-md text-on-surface-variant">{lang.subtitle}</span>
                </div>
                <span
                  className={`material-symbols-outlined text-[26px] ${
                    checked ? 'text-primary icon-filled' : 'text-outline'
                  }`}
                  aria-hidden="true"
                >
                  {checked ? 'check_circle' : 'radio_button_unchecked'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Real Web Speech Preview */}
        <section className="p-md rounded-card bg-surface-container border border-outline-variant flex flex-col gap-sm">
          <div className="flex items-center justify-between gap-sm">
            <div className="flex items-center gap-sm">
              <button
                type="button"
                onClick={handlePlayPreview}
                disabled={!canSpeak}
                aria-label={playing ? 'Stop voice preview' : 'Listen to voice greeting preview'}
                className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-full bg-accent-container text-on-accent-container inline-flex items-center justify-center hover:opacity-90 disabled:opacity-50 transition-opacity duration-state-change"
              >
                <span className="material-symbols-outlined text-[24px]">
                  {playing ? 'stop' : 'volume_up'}
                </span>
              </button>
              <div className="flex flex-col">
                <span className="font-label text-label-md text-on-surface">Audio preview</span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {!canSpeak
                    ? 'Voice playback not supported in this browser'
                    : playing
                      ? 'Playing voice preview...'
                      : 'Tap to hear a gentle greeting'}
                </span>
              </div>
            </div>
            {playing && (
              <div className="playing flex items-center gap-1 h-6 pr-xs" aria-hidden="true">
                <span className="w-1 h-3 rounded-full bg-accent wave-bar" />
                <span className="w-1 h-5 rounded-full bg-accent wave-bar" />
                <span className="w-1 h-4 rounded-full bg-accent wave-bar" />
                <span className="w-1 h-6 rounded-full bg-accent wave-bar" />
              </div>
            )}
          </div>
          <p className="font-body text-body-md text-on-surface italic border-t border-outline-variant pt-sm">
            &ldquo;{selected.previewQuote}&rdquo;
          </p>
          {audioNote && <p className="font-body text-body-sm text-error">{audioNote}</p>}
        </section>
      </main>

      <footer className="pb-sm">
        <Link
          to={`/onboarding/role?lang=${language}`}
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
