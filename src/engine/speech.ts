import { Platform } from 'react-native';
import * as Speech from 'expo-speech';

// ---- Text-to-Speech (ResponsiveVoice / expo-speech equivalent) ----------
export const tts = {
  speak(text: string, opts?: { rate?: number; onDone?: () => void }) {
    Speech.stop();
    Speech.speak(text, {
      rate: opts?.rate ?? 0.9,
      onDone: opts?.onDone,
    });
  },
  stop() {
    Speech.stop();
  },
};

// ---- Speech-to-Text (Vosk / Web Speech API) -----------------------------
// On web we use the browser's SpeechRecognition. On native, recognition is
// not bundled, so callers fall back to manual transcript entry.

type WebSpeechRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
};

function getRecognitionCtor(): (new () => WebSpeechRecognition) | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export interface SttSession {
  stop: () => void;
}

// Starts continuous recognition. Invokes onTranscript with the full
// accumulated transcript as it grows, and onEnd when recognition stops.
export function startSpeechToText(handlers: {
  onTranscript: (text: string) => void;
  onError?: (msg: string) => void;
  onEnd?: () => void;
}): SttSession | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    handlers.onError?.('Speech recognition is not supported on this device.');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.continuous = true;
  recognition.interimResults = true;

  let finalText = '';

  recognition.onresult = (event: any) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalText += transcript + ' ';
      } else {
        interim += transcript;
      }
    }
    handlers.onTranscript((finalText + interim).trim());
  };

  recognition.onerror = (e: any) => {
    handlers.onError?.(e?.error ? String(e.error) : 'Recognition error');
  };

  recognition.onend = () => {
    handlers.onEnd?.();
  };

  recognition.start();

  return {
    stop: () => recognition.stop(),
  };
}
