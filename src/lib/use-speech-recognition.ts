"use client";
import { useEffect, useRef, useState } from "react";

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

// Pengenalan suara bawaan browser (id-ID). onFinish menerima transkrip akhir,
// atau string kosong bila tidak ada suara yang terdengar.
export function useSpeechRecognition({
  onFinish,
  onError,
}: {
  onFinish: (transcript: string) => void;
  onError: (message: string) => void;
}) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const session = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const speech = window as SpeechWindow;
    setSupported(Boolean(speech.SpeechRecognition ?? speech.webkitSpeechRecognition));
    return () => session.current?.stop();
  }, []);

  function toggle() {
    if (session.current) {
      session.current.stop();
      return;
    }
    const speech = window as SpeechWindow;
    const Recognition = speech.SpeechRecognition ?? speech.webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    let heard = "",
      failed = false;
    recognition.lang = "id-ID";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      heard = Array.from(event.results, (result) => result[0]?.transcript ?? "").join(" ");
      setTranscript(heard);
    };
    recognition.onerror = (event) => {
      failed = true;
      onError(
        event.error === "not-allowed" || event.error === "service-not-allowed"
          ? "Izinkan akses mikrofon untuk memakai input suara."
          : event.error === "no-speech"
            ? "Suara belum terdengar. Coba lagi lebih dekat ke mikrofon."
            : "Suara belum berhasil dikenali. Coba lagi.",
      );
    };
    recognition.onend = () => {
      session.current = null;
      setListening(false);
      if (!failed) onFinish(heard);
    };
    session.current = recognition;
    setTranscript("");
    setListening(true);
    recognition.start();
  }

  return { supported, listening, transcript, toggle, clear: () => setTranscript("") };
}
