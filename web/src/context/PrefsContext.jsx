import { createContext, useContext, useEffect, useState } from 'react';
import { getLangMeta, getStrings } from '../utils/i18n.js';

const PrefsContext = createContext(null);

export function PrefsProvider({ children }) {
  // Kept strictly in memory (no care data or tokens ever written to localStorage).
  const [language, setLanguage] = useState('en');
  const [textSize, setTextSize] = useState('large'); // 'standard' | 'large' | 'extra'
  const [voiceAssist, setVoiceAssist] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) root.classList.add('reduced-motion');
    else root.classList.remove('reduced-motion');
  }, [reducedMotion]);

  useEffect(() => {
    const root = document.documentElement;
    if (textSize === 'extra') root.style.fontSize = '19px';
    else if (textSize === 'standard') root.style.fontSize = '15px';
    else root.style.fontSize = '16px';
  }, [textSize]);

  const t = getStrings(language);
  const langMeta = getLangMeta(language);

  return (
    <PrefsContext.Provider
      value={{
        language,
        setLanguage,
        textSize,
        setTextSize,
        voiceAssist,
        setVoiceAssist,
        reducedMotion,
        setReducedMotion,
        t,
        langMeta,
      }}
    >
      {children}
    </PrefsContext.Provider>
  );
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}
