export function supportsSpeechSynthesis() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function speakText(text, { lang = 'en-IN', onEnd, onError } = {}) {
  if (!supportsSpeechSynthesis()) {
    onError?.('Read-aloud is not supported in this browser.');
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.92;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onError?.('Unable to play voice preview on this device.');
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onError?.('Unable to play voice preview on this device.');
    return false;
  }
}

export function stopSpeaking() {
  if (supportsSpeechSynthesis()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancellation errors.
    }
  }
}

export function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function supportsSpeechRecognition() {
  return Boolean(getSpeechRecognitionConstructor());
}
