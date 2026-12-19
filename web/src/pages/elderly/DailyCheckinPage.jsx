import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { sahaara } from '../../api.mjs';
import { usePrefs } from '../../context/PrefsContext.jsx';
import { MoodIcon } from '../../components/MoodIcon.jsx';
import { FeedbackBanner } from '../../components/FeedbackBanner.jsx';
import { LoadingState } from '../../components/LoadingState.jsx';
import { HELP_LABELS, MOOD_LABELS, ROUTINE_LABELS } from '../../utils/format.js';
import { getSpeechRecognitionConstructor } from '../../utils/speech.js';

export function DailyCheckinPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { langMeta, voiceAssist } = usePrefs();

  const paramMood = params.get('mood');
  const validParamMood = ['good', 'okay', 'not_well'].includes(paramMood) ? paramMood : null;

  const [step, setStep] = useState(1);
  const [mood, setMood] = useState(validParamMood || 'good');
  const [routine, setRoutine] = useState('done');
  const [needsHelp, setNeedsHelp] = useState('no');
  const [note, setNote] = useState('');
  const [connections, setConnections] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceNoteError, setVoiceNoteError] = useState('');

  const recognitionRef = useRef(null);
  const SpeechRecognition = getSpeechRecognitionConstructor();
  const canDictate = Boolean(voiceAssist && SpeechRecognition);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const dash = await sahaara.adultDashboard();
        if (!active) return;
        setConnections(dash.connections || []);
        if (dash.checkin) {
          setMood(validParamMood || dash.checkin.mood);
          setRoutine(dash.checkin.routine);
          setNeedsHelp(dash.checkin.needs_help);
          setNote(dash.checkin.note || '');
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not load current check-in.');
      } finally {
        if (active) setLoadingInit(false);
      }
    })();
    return () => {
      active = false;
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors on unmount.
      }
    };
  }, [validParamMood]);

  function toggleDictation() {
    setVoiceNoteError('');
    if (!SpeechRecognition) {
      setVoiceNoteError('Voice dictation is not supported in this browser.');
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = langMeta.speechLang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setNote((prev) => `${prev ? prev + ' ' : ''}${transcript}`.slice(0, 500));
        }
      };
      recognition.onerror = () => {
        setListening(false);
        setVoiceNoteError('Microphone input could not be captured. You can type your note instead.');
      };
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setVoiceNoteError('Could not start voice dictation.');
    }
  }

  async function handleSubmit() {
    setError('');
    setSubmitting(true);
    try {
      const result = await sahaara.submitCheckin({
        mood,
        routine,
        needs_help: needsHelp,
        note: note.trim(),
      });
      navigate('/check-in/success', {
        replace: true,
        state: {
          checkin: result.checkin,
          urgent_guidance: result.urgent_guidance,
          caregiverNames: connections.map((c) => c.name),
        },
      });
    } catch (err) {
      setError(err.message || 'Could not submit check-in.');
    } finally {
      setSubmitting(false);
    }
  }

  const disclosureText =
    connections.length === 0
      ? 'No caregivers are currently connected. Your note will stay private to your account unless you connect someone later.'
      : connections.length === 1
        ? `This note is visible to ${connections[0].name}.`
        : `This note is visible to your ${connections.length} connected caregivers (${connections.map((c) => c.name).join(', ')}).`;

  return (
    <div className="min-h-screen w-full max-w-[390px] sm:max-w-[520px] mx-auto px-page-margin py-lg flex flex-col justify-between gap-lg">
      {/* Header & Progress */}
      <header className="flex flex-col gap-md">
        <div className="flex items-center justify-between">
          {step === 1 ? (
            <Link
              to="/home"
              aria-label="Go back to home"
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-surface-container border border-outline-variant text-on-surface inline-flex items-center justify-center hover:bg-secondary"
            >
              <span className="material-symbols-outlined text-[22px]">arrow_back</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              aria-label="Previous question"
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-surface-container border border-outline-variant text-on-surface inline-flex items-center justify-center hover:bg-secondary"
            >
              <span className="material-symbols-outlined text-[22px]">arrow_back</span>
            </button>
          )}
          <span className="font-label text-label-md text-on-surface-variant tabular-nums">
            Question {step} of 3
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-surface-enter"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center gap-lg">
        {error && <FeedbackBanner type="error" message={error} onDismiss={() => setError('')} />}

        {loadingInit ? (
          <LoadingState label="Preparing check-in..." />
        ) : step === 1 ? (
          <section className="flex flex-col gap-lg">
            <div className="flex flex-col gap-2xs">
              <span className="font-label text-label-sm text-primary">Daily check-in</span>
              <h1 className="font-headline text-headline-lg text-on-surface text-balance">
                How are you feeling today?
              </h1>
            </div>

            <div className="flex flex-col gap-sm" role="radiogroup" aria-label="How are you feeling today?">
              {['good', 'okay', 'not_well'].map((key) => {
                const selected = mood === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setMood(key)}
                    className={`min-h-[68px] px-md py-sm rounded-card flex items-center justify-between transition-all duration-state-change ${
                      selected
                        ? 'border-2 border-primary bg-primary-container'
                        : 'border border-outline-variant bg-surface-container hover:border-primary'
                    }`}
                  >
                    <div className="flex items-center gap-md">
                      <MoodIcon mood={key} className="w-8 h-8 shrink-0" />
                      <span className="font-title text-title-lg text-on-surface">
                        {MOOD_LABELS[key]}
                      </span>
                    </div>
                    {selected && (
                      <span className="material-symbols-outlined text-primary text-[22px] icon-filled">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ) : step === 2 ? (
          <section className="flex flex-col gap-lg">
            <div className="flex flex-col gap-2xs">
              <span className="font-label text-label-sm text-primary">Daily routine</span>
              <h1 className="font-headline text-headline-lg text-on-surface text-balance">
                Have you completed your daily routine?
              </h1>
            </div>

            <div
              className="flex flex-col gap-sm"
              role="radiogroup"
              aria-label="Have you completed your daily routine?"
            >
              {['done', 'partly', 'not_done', 'not_applicable'].map((key) => {
                const selected = routine === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setRoutine(key)}
                    className={`min-h-[60px] px-md py-sm rounded-card text-left font-title text-title-lg text-on-surface flex items-center justify-between transition-all ${
                      selected
                        ? 'border-2 border-primary bg-primary-container'
                        : 'border border-outline-variant bg-surface-container hover:border-primary'
                    }`}
                  >
                    <span>{ROUTINE_LABELS[key]}</span>
                    {selected && (
                      <span className="material-symbols-outlined text-primary text-[22px] icon-filled">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="flex flex-col gap-md">
            <div className="flex flex-col gap-2xs">
              <span className="font-label text-label-sm text-primary">Support</span>
              <h1 className="font-headline text-headline-lg text-on-surface text-balance">
                Do you need any help?
              </h1>
            </div>

            <div className="flex flex-col gap-xs" role="radiogroup" aria-label="Do you need any help?">
              {['no', 'yes', 'urgent'].map((key) => {
                const selected = needsHelp === key;
                const isUrgent = key === 'urgent';
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setNeedsHelp(key)}
                    className={`min-h-[56px] px-md py-sm rounded-card text-left font-title text-title-md flex items-center justify-between transition-all ${
                      selected
                        ? isUrgent
                          ? 'border-2 border-error bg-error-container text-on-error-container'
                          : 'border-2 border-primary bg-primary-container text-on-surface'
                        : `border border-outline-variant bg-surface-container ${
                            isUrgent ? 'text-error' : 'text-on-surface'
                          }`
                    }`}
                  >
                    <span>{HELP_LABELS[key]}</span>
                    {selected && (
                      <span
                        className={`material-symbols-outlined text-[22px] icon-filled ${
                          isUrgent ? 'text-error' : 'text-primary'
                        }`}
                      >
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Immediate Urgent Guidance */}
            {needsHelp === 'urgent' && (
              <div
                role="alert"
                className="p-md rounded-card bg-error-container border border-error flex flex-col gap-xs"
              >
                <p className="font-title text-title-md text-on-error-container">
                  If you need immediate help, contact local emergency services or someone nearby now. Do not wait for this app.
                </p>
                <a
                  href="tel:112"
                  className="min-h-[48px] px-md rounded-xl bg-error text-on-error font-label text-label-md inline-flex items-center justify-center gap-xs"
                >
                  <span className="material-symbols-outlined text-[20px]">call</span>
                  <span>Call emergency services (112)</span>
                </a>
              </div>
            )}

            {/* Optional Note + Real Speech Recognition */}
            <div className="flex flex-col gap-xs pt-xs">
              <div className="flex items-center justify-between gap-sm">
                <label htmlFor="caregiver-note" className="font-label text-label-md text-on-surface">
                  Optional note
                </label>
                {canDictate && (
                  <button
                    type="button"
                    onClick={toggleDictation}
                    className={`min-h-[48px] px-sm rounded-full border border-outline-variant bg-surface-container inline-flex items-center gap-xs font-label text-label-sm text-primary ${
                      listening ? 'recording' : ''
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {listening ? 'stop' : 'mic'}
                    </span>
                    {listening && (
                      <span className="inline-flex items-center gap-1 h-3" aria-hidden="true">
                        <span className="wave-bar w-1 h-3 bg-primary rounded-full" />
                        <span className="wave-bar w-1 h-3 bg-primary rounded-full" />
                        <span className="wave-bar w-1 h-3 bg-primary rounded-full" />
                      </span>
                    )}
                    <span>{listening ? 'Listening...' : 'Speak'}</span>
                  </button>
                )}
              </div>
              <textarea
                id="caregiver-note"
                rows={3}
                maxLength={500}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Share a short note with your connected caregivers..."
                className="w-full p-sm rounded-input bg-surface-container border border-outline-variant font-body text-body-lg text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-0"
              />
              <div className="flex items-start justify-between gap-sm">
                <p className="font-body text-body-sm text-on-surface-variant flex items-start gap-1">
                  <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">
                    visibility
                  </span>
                  <span>{disclosureText}</span>
                </p>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums shrink-0">
                  {note.length}/500
                </span>
              </div>
              {voiceNoteError && (
                <p className="font-body text-body-sm text-error">{voiceNoteError}</p>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="flex flex-col gap-xs pt-sm">
        {step < 3 ? (
          <button
            type="button"
            disabled={loadingInit}
            onClick={() => setStep((s) => s + 1)}
            className="w-full min-h-[52px] px-lg rounded-xl bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-xs hover:opacity-95 disabled:opacity-60 transition-opacity duration-state-change"
          >
            <span>Next</span>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="w-full min-h-[52px] px-lg rounded-xl bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-xs hover:opacity-95 disabled:opacity-60 transition-opacity duration-state-change"
          >
            <span>{submitting ? 'Submitting...' : 'Submit Check-in'}</span>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              check
            </span>
          </button>
        )}
      </footer>
    </div>
  );
}
