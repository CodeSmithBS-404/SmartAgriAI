"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bot,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { ChatMessage, Language } from "@/lib/types";

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const QUICK_PROMPTS: Record<Language, string[]> = {
  en: [
    "Yellow spots on rice leaves",
    "Best irrigation schedule for wheat",
    "Organic pest control for aphids",
    "How to fix acidic soil pH 5.2?",
  ],
  hi: [
    "धान की पत्तियों पर पीले धब्बे",
    "गेहूँ के लिए सिंचाई समय-सारणी",
    "माहू (Aphids) के लिए जैविक कीट नियंत्रण",
    "अम्लीय मिट्टी (pH 5.2) कैसे सुधारें?",
  ],
  bn: [
    "ধানের পাতায় হলুদ দাগ কেন?",
    "গমের জন্য আদর্শ সেচ সময়সূচী",
    "জাবপোকা দমনে জৈব উপায়",
    "অম্লীয় মাটি (pH 5.2) কীভাবে ঠিক করব?",
  ],
};

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-[#16241B] dark:text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function MarkdownMessage({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    if (
      line.startsWith("|") &&
      i + 1 < lines.length &&
      lines[i + 1].includes("---")
    ) {
      const headers = line
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(
          lines[i]
            .trim()
            .split("|")
            .map((c) => c.trim())
            .filter(Boolean)
        );
        i++;
      }
      elements.push(
        <div
          key={`tbl-${i}`}
          className="my-2 overflow-x-auto rounded-xl border border-[#DDE6D5]"
        >
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF4EA] font-bold text-[#1B4332]">
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi} className="px-3 py-2">
                    {renderInlineMarkdown(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBF1E6] bg-white">
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 text-[#2C4032]">
                      {renderInlineMarkdown(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (line.startsWith("### ") || line.startsWith("## ")) {
      const heading = line.replace(/^#{2,3}\s+/, "");
      elements.push(
        <h4 key={`h-${i}`} className="mt-2 text-sm font-extrabold text-[#1B4332]">
          {renderInlineMarkdown(heading)}
        </h4>
      );
      i++;
      continue;
    }

    if (line.startsWith("* ") || line.startsWith("- ")) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("* ") || lines[i].trim().startsWith("- "))
      ) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-1.5 space-y-1 pl-4">
          {items.map((item, idx) => (
            <li key={idx} className="list-disc text-xs leading-relaxed sm:text-sm">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="my-1.5 space-y-1 pl-4">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="list-decimal text-xs leading-relaxed sm:text-sm"
            >
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    elements.push(
      <p key={`p-${i}`} className="text-xs leading-relaxed sm:text-sm">
        {renderInlineMarkdown(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-1.5">{elements}</div>;
}

export function AgronomistChatView() {
  const {
    t,
    language,
    chatLoading,
    chatLoadError,
    refreshChatHistory,
    chatMessages,
    chatSending: sending,
    chatError,
    sendChatMessage,
    retryLastChatMessage,
    clearChatHistory,
  } = useApp();

  const [inputText, setInputText] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sendMessage = (text: string) => {
    if (!text.trim() || sending) return;
    setInputText("");
    void sendChatMessage(text);
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [chatMessages, sending]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleVoiceInput = () => {
    setVoiceNotice(null);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice(t.chat.voiceNotSupported);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = LANGUAGE_LABELS[language].speechLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const toggleSpeak = (msg: ChatMessage) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (speakingId === msg.id) {
      setSpeakingId(null);
      return;
    }

    const plainText = msg.content.replace(/[*#|`]/g, " ");
    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.lang = LANGUAGE_LABELS[language].speechLang;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <BackButton />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1B4332] dark:text-emerald-300">
            {t.chat.title}
          </h1>
          <p className="mt-1 text-sm text-[#546B5C] dark:text-slate-400">{t.chat.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={chatLoading}
            onClick={() => void refreshChatHistory(true)}
            aria-label="Refresh chat history"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4DFCC] bg-white px-3 py-2 text-xs font-bold text-[#1B4332] transition hover:bg-[#EDF3E8] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-slate-800"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${chatLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          {chatMessages.length > 0 && (
            <button
              type="button"
              onClick={() => void clearChatHistory()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4DFCC] bg-white px-3 py-2 text-xs font-bold text-[#546B5C] transition hover:border-[#DC2626] hover:text-[#DC2626] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-red-500 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.chat.clearChat}
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-900/10 bg-white p-3.5 shadow-xs dark:border-emerald-400/15 dark:bg-[#131E1A]">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1B4332] dark:text-emerald-300">
          <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
          {t.chat.quickPromptsTitle}
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS[language].map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={sending}
              onClick={() => sendMessage(chip)}
              className="rounded-full border border-emerald-900/15 bg-[#FAFBF7] px-3 py-1.5 text-xs font-semibold text-[#1B4332] transition-all duration-300 hover:border-[#40916C] hover:bg-[#E6F4EC] disabled:opacity-50 dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-300 dark:hover:border-emerald-400/40 dark:hover:bg-[#1B2A24]"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <div className="flex h-[500px] flex-col rounded-2xl border border-emerald-900/10 bg-white shadow-xs dark:border-emerald-400/15 dark:bg-[#131E1A]">
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {chatLoadError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]"
            >
              <span className="flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                {chatLoadError}
              </span>
              <button
                type="button"
                onClick={() => void refreshChatHistory(true)}
                className="rounded-lg bg-[#1B4332] px-2.5 py-1 text-[11px] font-bold text-white"
              >
                Retry
              </button>
            </div>
          )}
          {chatLoading ? (
            <div className="space-y-4">
              <div className="shimmer-skeleton h-12 w-2/3 rounded-2xl" />
              <div className="shimmer-skeleton ml-auto h-12 w-1/2 rounded-2xl" />
              <div className="shimmer-skeleton h-16 w-3/4 rounded-2xl" />
            </div>
          ) : chatMessages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F4EC] text-[#1B4332] dark:bg-emerald-950/70 dark:text-emerald-300">
                <Bot className="h-7 w-7" />
              </div>
              <p className="mt-3 text-base font-bold text-[#1B4332] dark:text-emerald-300">
                AgriSmart AI Agronomist Ready
              </p>
              <p className="mt-1 max-w-md text-xs text-[#546B5C] dark:text-slate-400">
                Tap a quick prompt above, type a field question, or press the
                microphone button to speak in {LANGUAGE_LABELS[language].native}.
                All messages sync to Supabase.
              </p>
            </div>
          ) : (
            chatMessages.map((msg) => {
              const isUser = msg.role === "user";
              const isSpeaking = speakingId === msg.id;
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1B4332] text-white dark:bg-emerald-600">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                      isUser
                        ? "bg-[#064E3B] text-white dark:bg-emerald-700"
                        : "border border-emerald-900/10 bg-[#FAFBF7] text-[#16241B] dark:border-emerald-400/15 dark:bg-[#0D1512]/80 dark:text-emerald-50"
                    }`}
                  >
                    {msg.contextTag && (
                      <span className="mb-1.5 inline-block rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                        {msg.contextTag}
                      </span>
                    )}

                    {isUser ? (
                      <p className="text-xs leading-relaxed sm:text-sm">
                        {msg.content}
                      </p>
                    ) : (
                      <>
                        <MarkdownMessage content={msg.content} />
                        <div className="mt-2.5 flex items-center justify-between border-t border-[#E4ECDE] pt-2">
                          <span className="text-[10px] font-semibold uppercase text-[#546B5C]">
                            Gemini AI
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleSpeak(msg)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                              isSpeaking
                                ? "bg-[#FEE2E2] text-[#991B1B]"
                                : "bg-[#E6F4EC] text-[#1B4332] hover:bg-[#D4ECDE]"
                            }`}
                          >
                            {isSpeaking ? (
                              <>
                                <VolumeX className="h-3.5 w-3.5" />
                                {t.chat.stopReading}
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5" />
                                {t.chat.readAloud}
                              </>
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#40916C] text-white">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1B4332] text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E4ECDE] bg-[#FAFDF8] px-4 py-2.5 text-xs font-semibold text-[#425A4A]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#40916C]" />
                Thinking...
              </div>
            </div>
          )}
        </div>

        {chatError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 border-t border-[#FCA5A5] bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#991B1B]"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
              <span>{chatError}</span>
            </div>
            <button
              type="button"
              disabled={sending}
              onClick={() => void retryLastChatMessage()}
              className="inline-flex items-center gap-1 rounded-lg bg-[#1B4332] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#143326] disabled:opacity-50"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </button>
          </div>
        )}

        {voiceNotice && (
          <div className="border-t border-[#FDE68A] bg-[#FFFBEB] px-4 py-2 text-xs font-medium text-[#92400E]">
            {voiceNotice}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(inputText);
          }}
          className="flex items-center gap-2 border-t border-[#E4ECDE] p-3 dark:border-slate-800"
        >
          <button
            type="button"
            onClick={toggleVoiceInput}
            aria-label="Voice input"
            title={listening ? t.chat.listening : "Speak query"}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
              listening
                ? "animate-pulse border-[#DC2626] bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/70"
                : "border-[#D4DFCC] bg-[#FAFDF8] text-[#1B4332] hover:bg-[#EDF3E8] dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-300 dark:hover:bg-slate-700"
            }`}
          >
            {listening ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={listening ? t.chat.listening : t.chat.placeholder}
            className="min-w-0 flex-1 rounded-xl border border-emerald-900/15 bg-[#FAFBF7] px-3.5 py-2.5 text-sm text-[#16241B] placeholder:text-[#7A8F81] focus:border-[#064E3B] focus:bg-white focus:outline-none dark:border-emerald-400/15 dark:bg-[#0D1512] dark:text-emerald-50 dark:placeholder:text-slate-500 dark:focus:border-[#10B981]"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || sending}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1B4332] px-4 text-xs font-bold text-white transition hover:bg-[#143326] disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:text-sm"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">{t.chat.send}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
