"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { Language } from "@/lib/types";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionErrorEventLike {
  error?: string;
}
interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type SpeechRecognitionConstructorLike = new () => SpeechRecognitionInstanceLike;

function getSpeechConstructor(): SpeechRecognitionConstructorLike | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructorLike;
    webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

const emptySubscribe = () => () => {};

export function useVoiceInput(
  lang: Language,
  onTranscript?: (text: string, isFinal: boolean) => void
) {
  const supported = useSyncExternalStore(
    emptySubscribe,
    () => Boolean(getSpeechConstructor()),
    () => false
  );

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const stopListening = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
    setListening(false);
  }, []);

  useEffect(() => {
    return () => {
      try {
        recRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
      recRef.current = null;
    };
  }, []);

  const startListening = useCallback(() => {
    const Ctor = getSpeechConstructor();
    if (!Ctor) {
      setError("unsupported");
      return;
    }

    try {
      recRef.current?.abort();
    } catch {
      // Ignore
    }

    setError(null);
    const recognition = new Ctor();
    recognition.lang = LANGUAGE_LABELS[lang]?.speechLang || "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let combined = "";
      let isFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        combined += res?.[0]?.transcript || "";
        if (res?.isFinal) isFinal = true;
      }
      const clean = combined.trim();
      setTranscript(clean);
      if (clean) {
        onTranscriptRef.current?.(clean, isFinal);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      setError(event?.error || "error");
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      recRef.current = null;
    };

    recRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setError("start_failed");
      setListening(false);
    }
  }, [lang]);

  const toggleListening = useCallback(() => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  }, [listening, startListening, stopListening]);

  return {
    supported,
    listening,
    transcript,
    error,
    startListening,
    stopListening,
    toggleListening,
  };
}
