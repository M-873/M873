// Bilingual (Bangla & English) Web Speech API helper

export type VoiceLang = 'en-US' | 'bn-BD';

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

export interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export const getSpeechRecognitionCtor = (): SpeechRecognitionCtor | null => {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
};

export const stopSpeaking = (): void => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
};

export const speakText = (text: string, preferredLang?: 'EN' | 'BN'): void => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    return;
  }

  window.speechSynthesis.cancel();

  const hasBengali = /[\u0980-\u09FF]/.test(text);
  const useBengali = hasBengali || preferredLang === 'BN';
  const targetLang = useBengali ? 'bn-BD' : 'en-US';

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = targetLang;
  utterance.rate = 1.0;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    const exactMatch = voices.find((v) =>
      useBengali
        ? v.lang.toLowerCase().startsWith('bn')
        : v.lang.toLowerCase() === 'en-us' || v.lang.toLowerCase().startsWith('en')
    );
    if (exactMatch) {
      utterance.voice = exactMatch;
    }
  }

  window.speechSynthesis.speak(utterance);
};
