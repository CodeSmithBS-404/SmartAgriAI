"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  Bot,
  Bug,
  Check,
  ChevronDown,
  CloudRain,
  Copy,
  Droplets,
  Globe,
  MapPin,
  MessageSquare,
  MessageSquarePlus,
  Mic,
  MicOff,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Pin,
  PinOff,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Share2,
  Sparkles,
  Sprout,
  Trash2,
  TrendingUp,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AgriRippleLoader } from "@/components/AgriRippleLoader";
import { UserAvatar } from "@/components/UserAvatar";
import { useApp } from "@/context/AppContext";
import { computeCropStageMetrics } from "@/lib/crop-stages";
import { chatTranslationLruCache } from "@/lib/dsa/lruCache";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import { getTargetLanguageLabel } from "@/lib/language";
import { createTranslator, translateFor } from "@/lib/translations";
import type { ChatMessage, ChatSession, Language } from "@/lib/types";

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function detectMessageLanguage(text: string): Language {
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0980-\u09FF]/.test(text)) return "bn";
  return "en";
}

function formatRelativeDate(iso: string, lang: Language): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "";
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) {
    return lang === "hi" ? "अभी" : lang === "bn" ? "এইমাত্র" : "Just now";
  }
  if (diffMin < 60) {
    return lang === "hi"
      ? `${diffMin} मि`
      : lang === "bn"
        ? `${diffMin} মি`
        : `${diffMin}m`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return lang === "hi"
      ? `${diffHr} घं`
      : lang === "bn"
        ? `${diffHr} ঘ`
        : `${diffHr}h`;
  }
  const locale = lang === "hi" ? "hi-IN" : lang === "bn" ? "bn-IN" : "en-IN";
  return new Date(ts).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
  });
}

function groupSessionsByDate(sessions: ChatSession[]): {
  pinned: ChatSession[];
  today: ChatSession[];
  prev7Days: ChatSession[];
  earlier: ChatSession[];
} {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const sevenDaysAgo = startOfToday - 7 * 86400000;

  const pinned: ChatSession[] = [];
  const today: ChatSession[] = [];
  const prev7Days: ChatSession[] = [];
  const earlier: ChatSession[] = [];

  for (const s of sessions) {
    if (s.pinned) {
      pinned.push(s);
      continue;
    }
    const ts = Date.parse(s.updatedAt);
    if (!Number.isFinite(ts) || ts >= startOfToday) {
      today.push(s);
    } else if (ts >= sevenDaysAgo) {
      prev7Days.push(s);
    } else {
      earlier.push(s);
    }
  }

  return { pinned, today, prev7Days, earlier };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult:
    | ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong
          key={idx}
          className="font-bold text-slate-900 dark:text-slate-50"
        >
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
          className="my-2 overflow-x-auto rounded-xl border border-slate-200/80 dark:border-white/[0.12]"
        >
          <table className="w-full text-left text-xs">
            <thead className="bg-emerald-50/80 font-bold text-[#064E3B] dark:bg-[#1A2430] dark:text-emerald-300">
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi} className="px-3 py-2">
                    {renderInlineMarkdown(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 bg-white dark:divide-white/[0.08] dark:bg-[#111820]">
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className="px-3 py-2 text-slate-700 dark:text-slate-200"
                    >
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
        <h4
          key={`h-${i}`}
          className="mt-2.5 text-sm font-extrabold text-[#064E3B] dark:text-emerald-300"
        >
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
            <li
              key={idx}
              className="list-disc text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm"
            >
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
              className="list-decimal text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm"
            >
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    elements.push(
      <p
        key={`p-${i}`}
        className="text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm"
      >
        {renderInlineMarkdown(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-1.5">{elements}</div>;
}

interface ChatMessageBubbleProps {
  msg: ChatMessage;
  displayedContent: string;
  isSpeaking: boolean;
  isCopied: boolean;
  showFollowUps: boolean;
  sending: boolean;
  followUpChips: string[];
  geminiAiLabel: string;
  copyLabel: string;
  readAloudLabel: string;
  stopReadingLabel: string;
  shareReplyLabel: string;
  followUpsTitle: string;
  displayName: string;
  email?: string;
  avatarUrl?: string | null;
  onCopy: (id: string, text: string) => void;
  onToggleSpeak: (msg: ChatMessage, text: string) => void;
  onShare: (msg: ChatMessage) => void;
  onSendFollowUp: (chip: string) => void;
}

const ChatMessageBubble = React.memo(function ChatMessageBubble({
  msg,
  displayedContent,
  isSpeaking,
  isCopied,
  showFollowUps,
  sending,
  followUpChips,
  geminiAiLabel,
  copyLabel,
  readAloudLabel,
  stopReadingLabel,
  shareReplyLabel,
  followUpsTitle,
  displayName,
  email,
  avatarUrl,
  onCopy,
  onToggleSpeak,
  onShare,
  onSendFollowUp,
}: ChatMessageBubbleProps) {
  const isUser = msg.role === "user";

  return (
    <div className="space-y-2.5 [content-visibility:auto] [contain-intrinsic-size:auto_120px]">
      <div
        className={`flex gap-2 sm:gap-3 ${
          isUser ? "justify-end" : "justify-start"
        }`}
      >
        {!isUser && (
          <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#064E3B] to-teal-600 text-white shadow-xs sm:flex">
            <Bot className="h-4 w-4" />
          </div>
        )}

        <div
          className={`max-w-[92%] px-4 py-3 sm:max-w-[82%] sm:px-5 sm:py-3.5 ${
            isUser
              ? "rounded-2xl rounded-br-md bg-gradient-to-br from-[#064E3B] to-teal-700 text-white shadow-sm dark:from-emerald-600 dark:to-teal-600"
              : "rounded-2xl rounded-bl-md border border-slate-200/80 bg-white/[0.96] text-slate-900 shadow-sm dark:border-white/[0.12] dark:bg-[#182633] dark:text-slate-50"
          }`}
        >
          {msg.contextTag && (
            <span
              className={`mb-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                isUser
                  ? "bg-white/20 text-white"
                  : "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300"
              }`}
            >
              {msg.contextTag}
            </span>
          )}

          {isUser ? (
            <p className="whitespace-pre-wrap text-xs leading-relaxed sm:text-sm">
              {displayedContent}
            </p>
          ) : (
            <>
              <MarkdownMessage content={displayedContent} />

              <div className="mt-2.5 flex flex-nowrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2 dark:border-white/[0.08]">
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Sparkles className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden sm:inline">{geminiAiLabel}</span>
                  <span className="sm:hidden">AI</span>
                </span>

                <div className="flex shrink-0 flex-nowrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onCopy(msg.id, displayedContent)}
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-slate-200/90 bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-700 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:border-white/[0.12] dark:bg-[#111C26] dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    {isCopied ? (
                      <Check className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3 shrink-0" />
                    )}
                    <span>{copyLabel}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSpeak(msg, displayedContent)}
                    className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-bold transition-colors ${
                      isSpeaking
                        ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
                        : "border border-emerald-500/20 bg-emerald-50 text-[#064E3B] hover:bg-emerald-100 dark:border-emerald-400/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="h-3 w-3 shrink-0" />
                        <span>{stopReadingLabel}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3 w-3 shrink-0" />
                        <span>{readAloudLabel}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onShare(msg)}
                    aria-label={shareReplyLabel}
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-slate-200/90 bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-700 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:border-white/[0.12] dark:bg-[#111C26] dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    <Share2 className="h-3 w-3 shrink-0" />
                    <span className="hidden sm:inline">{shareReplyLabel}</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {isUser && (
          <UserAvatar
            name={displayName}
            email={email}
            avatarUrl={avatarUrl}
            size="sm"
          />
        )}
      </div>

      {showFollowUps && !sending && (
        <div className="sm:pl-11">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {followUpsTitle}
          </p>
          <div className="flex flex-wrap gap-2">
            {followUpChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onSendFollowUp(chip)}
                className="rounded-2xl border border-emerald-950/12 bg-white/90 px-3.5 py-2 text-left text-xs font-semibold leading-snug text-[#064E3B] transition-colors hover:border-emerald-500/40 hover:bg-emerald-50 active:scale-[0.98] dark:border-white/[0.12] dark:bg-[#182633] dark:text-emerald-300 dark:hover:bg-emerald-500/15"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

interface CopilotComposerProps {
  draftSeed: string;
  sending: boolean;
  speechLang: string;
  speakQueryLabel: string;
  listeningLabel: string;
  placeholderLabel: string;
  sendLabel: string;
  voiceNotSupportedLabel: string;
  onSend: (text: string) => void;
  onVoiceNotice: (msg: string | null) => void;
}

const CopilotComposer = React.memo(function CopilotComposer({
  draftSeed,
  sending,
  speechLang,
  speakQueryLabel,
  listeningLabel,
  placeholderLabel,
  sendLabel,
  voiceNotSupportedLabel,
  onSend,
  onVoiceNotice,
}: CopilotComposerProps) {
  const [localDraft, setLocalDraft] = useState(draftSeed);
  const [listening, setListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const lastSeedRef = useRef(draftSeed);

  useEffect(() => {
    if (draftSeed === lastSeedRef.current) return;
    lastSeedRef.current = draftSeed;
    if (!draftSeed) return;
    const timer = window.setTimeout(() => {
      setLocalDraft(draftSeed);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [draftSeed]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const submitCurrent = () => {
    const trimmed = localDraft.trim();
    if (!trimmed || sending) return;
    setLocalDraft("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.overflowY = "hidden";
    }
    onSend(trimmed);
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setLocalDraft(val);
    const el = e.target;
    el.style.height = "auto";
    const capped = Math.min(el.scrollHeight, 112);
    el.style.height = `${capped}px`;
    el.style.overflowY = el.scrollHeight > 112 ? "auto" : "hidden";
  };

  const handleComposerKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitCurrent();
    }
  };

  const toggleVoiceInput = () => {
    onVoiceNotice(null);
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
      onVoiceNotice(voiceNotSupportedLabel);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = speechLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setLocalDraft((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitCurrent();
      }}
      className="shrink-0 border-t border-slate-200/80 bg-white/95 px-3 py-2.5 dark:border-white/[0.08] dark:bg-[#111C26]/95 sm:px-5 sm:py-3"
    >
      <div className="mx-auto flex w-full max-w-3xl items-end gap-2 rounded-2xl border border-slate-200/90 bg-[var(--input-bg)] px-3 py-2 shadow-sm dark:border-white/[0.14]">
        <button
          type="button"
          onClick={toggleVoiceInput}
          aria-label={speakQueryLabel}
          title={listening ? listeningLabel : speakQueryLabel}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
            listening
              ? "animate-pulse bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
              : "text-[#064E3B] hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-white/10"
          }`}
        >
          {listening ? (
            <MicOff className="h-4 w-4" />
          ) : (
            <Mic className="h-4 w-4" />
          )}
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          value={localDraft}
          onChange={handleTextareaChange}
          onKeyDown={handleComposerKeyDown}
          placeholder={listening ? listeningLabel : placeholderLabel}
          className="max-h-28 min-h-[36px] min-w-0 flex-1 resize-none overflow-y-hidden bg-transparent py-1.5 text-[15px] font-medium leading-snug text-[var(--input-text)] placeholder:text-slate-400 outline-none focus:outline-none dark:placeholder:text-slate-500"
        />

        <button
          type="submit"
          disabled={!localDraft.trim() || sending}
          aria-label={sendLabel}
          title={sendLabel}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#064E3B] to-teal-700 text-white shadow-sm transition-transform duration-150 hover:opacity-95 active:scale-[0.97] disabled:opacity-45 dark:from-emerald-600 dark:to-teal-600"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
});

export function AgronomistChatView() {
  const isClient = useIsClient();
  const {
    t,
    authUser,
    displayName,
    avatarUrl,
    language,
    chatLanguage,
    setChatLanguage,
    location,
    weather,
    activeCrop,
    chatLoading,
    chatLoadError,
    refreshChatHistory,
    chatMessages,
    chatSessions,
    activeChatSessionId,
    loadChatSession,
    renameChatSession,
    togglePinChatSession,
    deleteChatSession,
    restoreDeletedChatSession,
    clearAllChatSessions,
    chatDraft,
    setChatDraft,
    chatTranslations,
    setChatTranslations,
    chatHiddenBeforeIso,
    startNewChat,
    chatSending: sending,
    chatError,
    sendChatMessage,
    retryLastChatMessage,
    showToast,
    showError,
  } = useApp();

  const tChat = useMemo(() => createTranslator(chatLanguage), [chatLanguage]);
  const chatTr = useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translateFor(key, chatLanguage, vars),
    [chatLanguage]
  );

  const [desktopRailOpen, setDesktopRailOpen] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [undoSession, setUndoSession] = useState<ChatSession | null>(null);

  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [langMenuRect, setLangMenuRect] = useState<{
    top: number;
    right: number;
  } | null>(null);
  const [rowMenuState, setRowMenuState] = useState<{
    session: ChatSession;
    top: number;
    left: number;
    isMobileDrawer: boolean;
  } | null>(null);
  const [renamingSessionId, setRenamingSessionId] = useState<string | null>(
    null
  );
  const [renameDraft, setRenameDraft] = useState("");
  const [shareTarget, setShareTarget] = useState<{
    id: string;
    title: string;
    messages: ChatMessage[];
  } | null>(null);

  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [translatingChat, setTranslatingChat] = useState(false);
  const [showTransOverlay, setShowTransOverlay] = useState(false);
  const [transOverlayExiting, setTransOverlayExiting] = useState(false);
  const wasTranslatingRef = useRef(false);

  useEffect(() => {
    if (translatingChat) {
      wasTranslatingRef.current = true;
      const t0 = window.setTimeout(() => {
        setShowTransOverlay(true);
        setTransOverlayExiting(false);
      }, 0);
      return () => window.clearTimeout(t0);
    }
    if (!wasTranslatingRef.current) return;
    wasTranslatingRef.current = false;
    const raf = window.requestAnimationFrame(() => {
      setTransOverlayExiting(true);
    });
    const timer = window.setTimeout(() => {
      setShowTransOverlay(false);
      setTransOverlayExiting(false);
    }, 220);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [translatingChat]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomAnchorRef = useRef<HTMLDivElement>(null);
  const langBtnRef = useRef<HTMLButtonElement>(null);
  const langPopoverRef = useRef<HTMLDivElement>(null);
  const rowMenuPopoverRef = useRef<HTMLDivElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const translationsRef = useRef(chatTranslations);
  const inFlightBatchRef = useRef<string>("");
  const activeTranslateAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    translationsRef.current = chatTranslations;
  }, [chatTranslations]);

  useEffect(() => {
    if (renamingSessionId) {
      window.setTimeout(() => renameInputRef.current?.focus(), 20);
    }
  }, [renamingSessionId]);

  // Close language dropdown, row 3-dot menu, share modal & mobile drawer on Escape or outside click
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLangMenuOpen(false);
        setRowMenuState(null);
        setRenamingSessionId(null);
        setShareTarget(null);
        setMobileHistoryOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      const targetNode = e.target as Node;
      if (
        langMenuOpen &&
        langBtnRef.current &&
        !langBtnRef.current.contains(targetNode) &&
        langPopoverRef.current &&
        !langPopoverRef.current.contains(targetNode)
      ) {
        setLangMenuOpen(false);
      }
      if (
        rowMenuState &&
        rowMenuPopoverRef.current &&
        !rowMenuPopoverRef.current.contains(targetNode)
      ) {
        const triggerEl = (targetNode as HTMLElement | null)?.closest?.(
          "[data-chat-row-menu-trigger]"
        );
        if (!triggerEl) {
          setRowMenuState(null);
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [langMenuOpen, rowMenuState]);

  const stageMetrics = useMemo(
    () =>
      computeCropStageMetrics(
        activeCrop.cropId,
        activeCrop.stageKey,
        activeCrop.sowingDate
      ),
    [activeCrop.cropId, activeCrop.sowingDate, activeCrop.stageKey]
  );

  const cropNameChat = chatTr(`cropStage.crop_${activeCrop.cropId}`);
  const stageNameChat = chatTr(`cropStage.stage_${stageMetrics.effectiveStage}`);
  const tempVal = Math.round(weather?.currentTemp ?? 26);
  const rainVal = Math.round(weather?.rainRiskPercent ?? 20);

  const visibleMessages = useMemo(() => {
    if (!chatHiddenBeforeIso) return chatMessages;
    return chatMessages.filter((m) => m.timestamp >= chatHiddenBeforeIso);
  }, [chatHiddenBeforeIso, chatMessages]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return chatSessions;
    return chatSessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [chatSessions, searchQuery]);

  const groupedSessions = useMemo(
    () => groupSessionsByDate(filteredSessions),
    [filteredSessions]
  );

  // 4 Interactive 1-Tap Starter Cards strictly scoped to chatLanguage
  const promptCategories = useMemo(
    () => [
      {
        id: "pest",
        Icon: Bug,
        tone: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
        title: tChat.chat.catPestTitle,
        prompt: tChat("chat.catPestPrompt", { crop: cropNameChat }),
      },
      {
        id: "fertilizer",
        Icon: Sprout,
        tone: "bg-emerald-500/15 text-[#064E3B] dark:text-emerald-300",
        title: tChat.chat.catFertilizerTitle,
        prompt: tChat("chat.catFertilizerPrompt", { crop: cropNameChat }),
      },
      {
        id: "irrigation",
        Icon: Droplets,
        tone: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
        title: tChat.chat.catIrrigationTitle,
        prompt: tChat("chat.catIrrigationPrompt", {
          crop: cropNameChat,
          temp: tempVal,
          rain: rainVal,
        }),
      },
      {
        id: "mandi",
        Icon: TrendingUp,
        tone: "bg-amber-500/15 text-[#B45309] dark:text-amber-300",
        title: tChat.chat.catMandiTitle,
        prompt: tChat("chat.catMandiPrompt", { crop: cropNameChat }),
      },
    ],
    [cropNameChat, rainVal, tChat, tempVal]
  );

  const followUpChips = useMemo(
    () => [
      tChat("chat.followUp1", { crop: cropNameChat }),
      tChat("chat.followUp2", { crop: cropNameChat }),
      tChat("chat.followUp3", { crop: cropNameChat }),
    ],
    [cropNameChat, tChat]
  );

  // Auto-convert active visible messages whenever chatLanguage changes:
  // 1) Check instant 0ms sessionStorage cache (${sessionId}:${lang}:${msgId}) & state cache
  // 2) Prioritize recent 6 messages + follow-up chips first, then older messages in background
  const convertVisibleMessagesToLanguage = useCallback(
    async (
      targetLang: Language,
      msgs: ChatMessage[],
      signal?: AbortSignal
    ) => {
      if (msgs.length === 0) return;

      const sessionKeyPrefix = activeChatSessionId || "active";
      let sessionCache: Record<string, string> = {};
      try {
        const raw = sessionStorage.getItem("smartagri_chat_trans_v2");
        if (raw) {
          sessionCache = JSON.parse(raw) as Record<string, string>;
        }
      } catch {
        sessionCache = {};
      }

      const writeSessionCache = (entries: Record<string, string>) => {
        try {
          const raw = sessionStorage.getItem("smartagri_chat_trans_v2");
          const current = raw ? (JSON.parse(raw) as Record<string, string>) : {};
          const merged = { ...current, ...entries };
          // Keep sessionStorage cache bounded neatly
          const keys = Object.keys(merged);
          if (keys.length > 250) {
            for (const oldKey of keys.slice(0, keys.length - 250)) {
              delete merged[oldKey];
            }
          }
          sessionStorage.setItem("smartagri_chat_trans_v2", JSON.stringify(merged));
        } catch {
          // Ignore sessionStorage restrictions
        }
      };

      const existingMap = translationsRef.current[targetLang] ?? {};
      const lruKey = `${sessionKeyPrefix}:${targetLang}`;
      const lruCached = chatTranslationLruCache.get(lruKey) ?? {};
      const immediateAdditions: Record<string, string> = {};
      const pending: { id: string; text: string }[] = [];

      for (const msg of msgs) {
        if (existingMap[msg.id]) continue;
        if (lruCached[msg.id]) {
          immediateAdditions[msg.id] = lruCached[msg.id];
          continue;
        }
        const scKey = `${sessionKeyPrefix}:${targetLang}:${msg.id}`;
        if (sessionCache[scKey]) {
          immediateAdditions[msg.id] = sessionCache[scKey];
          continue;
        }
        const detected = detectMessageLanguage(msg.content);
        if (detected === targetLang) {
          immediateAdditions[msg.id] = msg.content;
        } else {
          pending.push({ id: msg.id, text: msg.content });
        }
      }

      if (Object.keys(immediateAdditions).length > 0) {
        const scEntries: Record<string, string> = {};
        for (const [id, text] of Object.entries(immediateAdditions)) {
          scEntries[`${sessionKeyPrefix}:${targetLang}:${id}`] = text;
        }
        writeSessionCache(scEntries);
        setChatTranslations((prev) => ({
          ...prev,
          [targetLang]: { ...prev[targetLang], ...immediateAdditions },
        }));
      }

      if (pending.length === 0) return;

      const batchKey = `${sessionKeyPrefix}:${targetLang}:${pending
        .map((p) => p.id)
        .join(",")}`;
      if (inFlightBatchRef.current === batchKey) return;
      inFlightBatchRef.current = batchKey;

      const recentBatch = pending.slice(-6);
      const olderBatch = pending.slice(0, -6);

      const sourceByLang: Partial<Record<Language, Record<string, string>>> = {};
      const sourceSessionEntries: Record<string, string> = {};
      for (const msg of msgs) {
        const detected = detectMessageLanguage(msg.content);
        if (!translationsRef.current[detected]?.[msg.id]) {
          sourceByLang[detected] = sourceByLang[detected] ?? {};
          sourceByLang[detected]![msg.id] = msg.content;
          sourceSessionEntries[`${sessionKeyPrefix}:${detected}:${msg.id}`] =
            msg.content;
        }
      }

      const translateBatch = async (
        batch: { id: string; text: string }[],
        includeChips: boolean
      ) => {
        const res = await fetch("/api/translate-chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
          body: JSON.stringify({
            messages: batch,
            followUpChips: includeChips ? followUpChips : [],
            targetLanguage: getTargetLanguageLabel(targetLang),
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          translations?: Record<string, string>;
          error?: string;
        };
        if (!res.ok || !data.translations) {
          throw new Error(data.error || "Failed to translate chat.");
        }

        const targetEntries: Record<string, string> = {};
        for (const [id, val] of Object.entries(data.translations)) {
          targetEntries[`${sessionKeyPrefix}:${targetLang}:${id}`] = val;
        }
        writeSessionCache({ ...sourceSessionEntries, ...targetEntries });

        const prevLru = chatTranslationLruCache.get(lruKey) ?? {};
        chatTranslationLruCache.set(lruKey, {
          ...prevLru,
          ...immediateAdditions,
          ...data.translations,
        });
        for (const [srcLang, entries] of Object.entries(sourceByLang) as [
          Language,
          Record<string, string>,
        ][]) {
          const srcLruKey = `${sessionKeyPrefix}:${srcLang}`;
          chatTranslationLruCache.set(srcLruKey, {
            ...(chatTranslationLruCache.get(srcLruKey) ?? {}),
            ...entries,
          });
        }

        setChatTranslations((prev) => {
          const next = { ...prev };
          for (const [srcLang, entries] of Object.entries(sourceByLang) as [
            Language,
            Record<string, string>,
          ][]) {
            next[srcLang] = { ...next[srcLang], ...entries };
          }
          next[targetLang] = {
            ...next[targetLang],
            ...immediateAdditions,
            ...data.translations,
          };
          return next;
        });
      };

      setTranslatingChat(true);
      try {
        await translateBatch(recentBatch, true);
        if (!signal?.aborted) {
          setTranslatingChat(false);
        }
        if (olderBatch.length > 0 && !signal?.aborted) {
          void translateBatch(olderBatch, false).catch(() => {});
        }
      } catch (err) {
        if (
          (err instanceof DOMException && err.name === "AbortError") ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }
        const msg =
          err instanceof Error ? err.message : "Failed to translate chat.";
        console.warn("[AgriCopilot] Auto-convert error:", msg);
        showError(msg);
      } finally {
        if (inFlightBatchRef.current === batchKey) {
          inFlightBatchRef.current = "";
        }
        if (!signal?.aborted) {
          setTranslatingChat(false);
        }
      }
    },
    [activeChatSessionId, followUpChips, setChatTranslations, showError]
  );

  useEffect(() => {
    if (visibleMessages.length === 0) return;
    if (activeTranslateAbortRef.current) {
      activeTranslateAbortRef.current.abort();
    }
    const controller = new AbortController();
    activeTranslateAbortRef.current = controller;
    const run = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;
      await convertVisibleMessagesToLanguage(
        chatLanguage,
        visibleMessages,
        controller.signal
      );
    };
    void run();
    return () => {
      controller.abort();
      if (activeTranslateAbortRef.current === controller) {
        activeTranslateAbortRef.current = null;
      }
    };
  }, [chatLanguage, convertVisibleMessagesToLanguage, visibleMessages]);

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim() || sending) return;
      setChatDraft("");
      void sendChatMessage(text);
    },
    [sendChatMessage, sending, setChatDraft]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      bottomAnchorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [visibleMessages.length, sending, chatTranslations, chatLanguage]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeak = useCallback(
    (msg: ChatMessage, textOverride?: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      if (speakingId === msg.id) {
        setSpeakingId(null);
        return;
      }

      const plainText = (textOverride ?? msg.content).replace(/[*#|`]/g, " ");
      const utterance = new SpeechSynthesisUtterance(plainText);
      utterance.lang = LANGUAGE_LABELS[chatLanguage].speechLang;
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      setSpeakingId(msg.id);
      window.speechSynthesis.speak(utterance);
    },
    [chatLanguage, speakingId]
  );

  const handleCopyText = useCallback(
    async (id: string, text: string, toastMsg: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedId(id);
        showToast(toastMsg, "success");
        window.setTimeout(() => {
          setCopiedId((curr) => (curr === id ? null : curr));
        }, 2000);
      } catch {
        showError("Clipboard permission denied.");
      }
    },
    [showError, showToast]
  );

  const handleCopyBubble = useCallback(
    (id: string, text: string) => {
      void handleCopyText(id, text, tChat.chat.copiedToast);
    },
    [handleCopyText, tChat.chat.copiedToast]
  );

  const formatTranscript = useCallback(
    (title: string, msgs: ChatMessage[]) => {
      const header = `*${tChat.chat.title} — ${title}*\n(${location.city}, ${location.state} • ${cropNameChat})\n`;
      const body = msgs
        .map((m) => {
          const text = chatTranslations[chatLanguage]?.[m.id] ?? m.content;
          const prefix = m.role === "user" ? "Farmer" : tChat.chat.title;
          return `\n[${prefix}]\n${text}`;
        })
        .join("\n");
      return `${header}${body}`;
    },
    [
      chatLanguage,
      chatTranslations,
      cropNameChat,
      location.city,
      location.state,
      tChat.chat.title,
    ]
  );

  const handleShareViaWhatsApp = (title: string, msgs: ChatMessage[]) => {
    const transcript = formatTranscript(title, msgs);
    const url = `https://wa.me/?text=${encodeURIComponent(transcript.slice(0, 3800))}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setShareTarget(null);
  };

  const handleNativeShare = async (title: string, msgs: ChatMessage[]) => {
    const transcript = formatTranscript(title, msgs);
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: transcript });
        setShareTarget(null);
        return;
      } catch {
        // User cancelled or unsupported; ignore
      }
    }
    await handleCopyText("transcript", transcript, t.chat.transcriptCopiedToast);
    setShareTarget(null);
  };

  const handleDeleteSession = async (sessionId: string) => {
    const deleted = await deleteChatSession(sessionId);
    if (deleted) {
      setUndoSession(deleted);
      showToast(t.chat.chatDeletedToast, "info");
    }
  };

  const handleUndoDelete = async () => {
    if (!undoSession) return;
    await restoreDeletedChatSession(undoSession);
    setUndoSession(null);
  };

  const lastAssistantId = useMemo(() => {
    for (let idx = visibleMessages.length - 1; idx >= 0; idx--) {
      if (visibleMessages[idx].role === "assistant") {
        return visibleMessages[idx].id;
      }
    }
    return null;
  }, [visibleMessages]);

  const activeSessionTitle = useMemo(() => {
    const found = chatSessions.find((s) => s.id === activeChatSessionId);
    if (found) return found.title;
    const firstUser = visibleMessages.find((m) => m.role === "user");
    return firstUser
      ? firstUser.content.slice(0, 48)
      : t.chat.title;
  }, [activeChatSessionId, chatSessions, t.chat.title, visibleMessages]);

  const handleShareBubble = useCallback(
    (msg: ChatMessage) => {
      setShareTarget({
        id: msg.id,
        title: activeSessionTitle,
        messages: [msg],
      });
    },
    [activeSessionTitle]
  );

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const openRowMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    session: ChatSession,
    isMobileDrawer: boolean
  ) => {
    e.stopPropagation();
    if (rowMenuState?.session.id === session.id) {
      setRowMenuState(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 186;
    const menuHeight = 196;
    const left = Math.max(
      12,
      Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)
    );
    const top = Math.max(
      12,
      Math.min(rect.bottom + 6, window.innerHeight - menuHeight - 12)
    );
    setRowMenuState({ session, top, left, isMobileDrawer });
  };

  const commitRename = (sessionId: string) => {
    const clean = renameDraft.trim();
    if (clean) {
      renameChatSession(sessionId, clean);
    }
    setRenamingSessionId(null);
    setRenameDraft("");
  };

  const renderRailBody = (isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Top Rail Header: Drawer Title (mobile) + New Chat Pill + Collapse/Close + Search */}
      <div className="space-y-2.5 border-b border-slate-200/80 p-3.5 dark:border-white/[0.08]">
        {isMobileDrawer && (
          <div className="flex items-center justify-between gap-2">
            <h2 className="truncate text-sm font-extrabold text-slate-900 dark:text-slate-50">
              {t.chat.historyHeading}
            </h2>
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(false)}
              aria-label={t.chat.hideSidebar}
              title={t.chat.hideSidebar}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:border-white/[0.12] dark:bg-[#182633] dark:text-slate-300 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              startNewChat();
              if (isMobileDrawer) setMobileHistoryOpen(false);
            }}
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#064E3B] to-teal-700 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition-transform duration-150 hover:opacity-95 active:scale-[0.98] dark:from-emerald-600 dark:to-teal-600"
          >
            <MessageSquarePlus className="h-4 w-4 shrink-0" />
            <span>{t.chat.newChat}</span>
          </button>

          {!isMobileDrawer && (
            <button
              type="button"
              onClick={() => setDesktopRailOpen(false)}
              aria-label={t.chat.hideSidebar}
              title={t.chat.hideSidebar}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:border-white/[0.12] dark:bg-[#182633] dark:text-slate-300 dark:hover:bg-white/10"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.chat.searchChatsPlaceholder}
            className="min-h-[36px] w-full rounded-xl border border-slate-200/90 bg-white py-1.5 pl-9 pr-8 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#064E3B] focus:outline-none dark:border-white/[0.12] dark:bg-[#182633] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-400 sm:text-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={t.common.clear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {undoSession && (
        <div className="mx-3 mt-2.5 flex items-center justify-between gap-2 rounded-2xl border border-amber-300/60 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-900 dark:border-amber-500/25 dark:bg-amber-950/40 dark:text-amber-200">
          <span className="truncate">{t.chat.chatDeletedToast}</span>
          <button
            type="button"
            onClick={() => void handleUndoDelete()}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-600 px-2.5 py-0.5 text-[10px] font-bold text-white hover:bg-amber-700"
          >
            <RotateCcw className="h-3 w-3" />
            {t.chat.undoBtn}
          </button>
        </div>
      )}

      {/* Scrollable Past Chats Grouped List */}
      <div
        onScroll={() => {
          if (rowMenuState) setRowMenuState(null);
        }}
        className="agri-thin-scrollbar flex-1 space-y-4 overflow-y-auto p-3"
      >
        {filteredSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <MessageSquare className="h-7 w-7 text-slate-400" />
            <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t.chat.noSavedChats}
            </p>
          </div>
        ) : (
          (
            [
              { label: t.chat.pinnedGroup, items: groupedSessions.pinned },
              { label: t.chat.todayGroup, items: groupedSessions.today },
              {
                label: t.chat.prev7DaysGroup,
                items: groupedSessions.prev7Days,
              },
              { label: t.chat.earlierGroup, items: groupedSessions.earlier },
            ] as const
          ).map(
            (group) =>
              group.items.length > 0 && (
                <div key={group.label} className="space-y-1.5">
                  <p className="flex items-center gap-1 px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {group.label === t.chat.pinnedGroup && (
                      <Pin className="h-2.5 w-2.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                    <span>{group.label}</span>
                  </p>
                  {group.items.map((session) => {
                    const isActive = session.id === activeChatSessionId;
                    const isRenaming = renamingSessionId === session.id;
                    const isMenuOpen = rowMenuState?.session.id === session.id;
                    return (
                      <div
                        key={session.id}
                        className={`group flex items-center gap-1.5 rounded-2xl border px-3 py-2.5 transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_64px] ${
                          isActive
                            ? "border-emerald-500/40 bg-emerald-50/90 dark:border-emerald-400/35 dark:bg-emerald-950/35"
                            : "border-transparent bg-white/75 hover:border-slate-200/80 hover:bg-emerald-50/60 dark:bg-[#182633]/85 dark:hover:border-white/[0.10] dark:hover:bg-white/[0.06]"
                        }`}
                      >
                        {isRenaming ? (
                          <div className="flex min-w-0 flex-1 items-center gap-1.5">
                            <input
                              ref={renameInputRef}
                              type="text"
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  commitRename(session.id);
                                } else if (e.key === "Escape") {
                                  e.preventDefault();
                                  setRenamingSessionId(null);
                                }
                              }}
                              className="min-w-0 flex-1 rounded-xl border border-emerald-500/50 bg-white px-2.5 py-1 text-base font-bold text-slate-900 focus:outline-none dark:bg-[#111820] dark:text-slate-50 sm:text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => commitRename(session.id)}
                              aria-label={t.chat.saveRename}
                              title={t.chat.saveRename}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setRenamingSessionId(null)}
                              aria-label={t.chat.cancelRename}
                              title={t.chat.cancelRename}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                loadChatSession(session.id);
                                if (isMobileDrawer) setMobileHistoryOpen(false);
                              }}
                              className="min-w-0 flex-1 text-left"
                            >
                              <p className="flex items-center gap-1.5 truncate text-xs font-bold text-slate-900 dark:text-slate-50">
                                {session.pinned && (
                                  <Pin className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                )}
                                <span className="truncate">{session.title}</span>
                              </p>
                              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                <span>
                                  {t("chat.messagesCount", {
                                    count: session.messages.length,
                                  })}
                                </span>
                                <span>•</span>
                                <span>
                                  {formatRelativeDate(
                                    session.updatedAt,
                                    language
                                  )}
                                </span>
                              </p>
                            </button>

                            <button
                              type="button"
                              data-chat-row-menu-trigger
                              aria-label={t.chat.moreActions}
                              title={t.chat.moreActions}
                              aria-expanded={isMenuOpen}
                              onClick={(e) =>
                                openRowMenu(e, session, isMobileDrawer)
                              }
                              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                                isActive || isMenuOpen
                                  ? "opacity-100"
                                  : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                              } ${
                                isMenuOpen
                                  ? "bg-emerald-500/20 text-[#064E3B] dark:text-emerald-300"
                                  : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                              }`}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )
          )
        )}
      </div>

      {/* Bottom Rail Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 px-3.5 py-2.5 text-[11px] dark:border-white/[0.08]">
        <span className="font-semibold text-slate-500 dark:text-slate-400">
          {t("chat.savedChatsCount", { count: chatSessions.length })}
        </span>

        {chatSessions.length > 0 &&
          (confirmClearAll ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  void clearAllChatSessions();
                  setUndoSession(null);
                  setConfirmClearAll(false);
                }}
                className="rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-rose-700"
              >
                {t.chat.confirmClearAll}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="rounded-full bg-slate-200 px-2 py-1 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="font-bold text-rose-600 hover:underline dark:text-rose-400"
            >
              {t.chat.clearAllBtn}
            </button>
          ))}
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex h-[calc(100dvh-166px-env(safe-area-inset-bottom))] min-h-[360px] w-full max-w-7xl flex-col gap-3 pb-2 md:h-[calc(100dvh-96px)] md:pb-0">
      {/* 2-Column Workspace Layout */}
      <div className="flex min-h-0 flex-1 gap-3">
        {/* Desktop Embedded Left Chat History Rail */}
        {desktopRailOpen && (
          <aside className="hidden w-[272px] shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 dark:border-white/[0.12] dark:bg-[#101C26]/92 lg:flex">
            {renderRailBody(false)}
          </aside>
        )}

        {/* Mobile / Tablet Floating Rounded Chat History Drawer via Portal (z-[70] above TopBar & Bottom Dock) */}
        {isClient &&
          mobileHistoryOpen &&
          createPortal(
            <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label={t.chat.historyHeading}>
              <div
                className="fixed inset-0 bg-black/50 transition-opacity duration-200"
                onClick={() => setMobileHistoryOpen(false)}
              />
              <aside className="fixed inset-y-3 left-3 flex w-[84vw] max-w-[310px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl dark:border-white/[0.12] dark:bg-[#101C26]">
                {renderRailBody(true)}
              </aside>
            </div>,
            document.body
          )}

        {/* Right Main Chat Box */}
        <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/[0.94] shadow-sm dark:border-white/[0.12] dark:bg-[#111C26]/[0.95] sm:rounded-[28px]">
          {/* Compact Top Studio Bar */}
          <header className="shrink-0 border-b border-slate-200/80 px-3 py-2.5 dark:border-white/[0.08] sm:px-5 sm:py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {!desktopRailOpen && (
                  <button
                    type="button"
                    onClick={() => setDesktopRailOpen(true)}
                    aria-label={t.chat.showSidebar}
                    title={t.chat.showSidebar}
                    className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-700 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:border-white/[0.14] dark:bg-[#182633] dark:text-slate-200 dark:hover:bg-white/10 lg:inline-flex"
                  >
                    <PanelLeftOpen className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setMobileHistoryOpen(true)}
                  aria-label={t.chat.showSidebar}
                  title={t.chat.showSidebar}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-700 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:border-white/[0.14] dark:bg-[#182633] dark:text-slate-200 dark:hover:bg-white/10 lg:hidden"
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </button>

                <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#064E3B] to-teal-600 text-white shadow-xs sm:flex">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-sm font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
                    <span className="sm:hidden">{tChat.chat.shortTitle}</span>
                    <span className="hidden sm:inline">{chatTr("chat.title")}</span>
                  </h1>
                </div>
              </div>

              {/* Studio Action Controls: Scoped Chat Language Dropdown, + New Chat, Share Chat */}
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <button
                  ref={langBtnRef}
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={langMenuOpen}
                  aria-label={chatTr("chat.chatLanguage")}
                  title={chatTr("chat.chatLanguage")}
                  onClick={() => {
                    if (!langMenuOpen && langBtnRef.current) {
                      const rect = langBtnRef.current.getBoundingClientRect();
                      setLangMenuRect({
                        top: rect.bottom + 6,
                        right: Math.max(12, window.innerWidth - rect.right),
                      });
                    }
                    setLangMenuOpen((o) => !o);
                  }}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-slate-200/90 bg-white px-2.5 text-xs font-bold text-slate-800 transition-colors hover:bg-emerald-50 dark:border-white/[0.15] dark:bg-[#182633] dark:text-slate-100 dark:hover:bg-white/10 sm:gap-1.5 sm:px-3.5"
                >
                  <Globe className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden text-[10px] font-semibold text-slate-500 dark:text-slate-400 md:inline">
                    {chatTr("chat.chatLanguage")}:
                  </span>
                  <span className="sm:hidden">{LANGUAGE_LABELS[chatLanguage].code}</span>
                  <span className="hidden sm:inline">{LANGUAGE_LABELS[chatLanguage].native}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      langMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={startNewChat}
                  aria-label={chatTr("chat.newChat")}
                  title={chatTr("chat.newChat")}
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/12 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-500/20 dark:text-emerald-300 sm:w-auto sm:px-3 ${
                    desktopRailOpen ? "lg:hidden" : ""
                  }`}
                >
                  <MessageSquarePlus className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">{chatTr("chat.newChat")}</span>
                </button>

                {visibleMessages.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setShareTarget({
                        id: activeChatSessionId,
                        title: activeSessionTitle,
                        messages: visibleMessages,
                      })
                    }
                    aria-label={chatTr("chat.shareChat")}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-slate-200/90 bg-white text-xs font-bold text-slate-700 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:border-white/[0.15] dark:bg-[#182633] dark:text-slate-200 dark:hover:bg-white/10 sm:w-auto sm:px-3.5"
                  >
                    <Share2 className="h-4 w-4 shrink-0" />
                    <span className="hidden sm:inline">{chatTr("chat.shareChat")}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Compact Live Farm Context Strip (Wraps cleanly so temp/rain never clips) */}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 px-0.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 sm:text-xs">
              <span className="inline-flex shrink-0 items-center gap-1 text-slate-600 dark:text-slate-300">
                <MapPin className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                {location.city}
              </span>
              <span className="shrink-0 text-slate-300 dark:text-slate-600">•</span>
              <span className="inline-flex shrink-0 items-center gap-1 text-[#064E3B] dark:text-emerald-300">
                <Sprout className="h-3 w-3 shrink-0" />
                {cropNameChat} ({stageNameChat})
              </span>
              <span className="shrink-0 text-slate-300 dark:text-slate-600">•</span>
              <span className="inline-flex shrink-0 items-center gap-1 text-sky-700 dark:text-sky-300">
                <CloudRain className="h-3 w-3 shrink-0" />
                {tempVal}°C / {rainVal}%
              </span>
            </div>
          </header>

          {/* Scrollable Message Stream with Scoped Contained Translation Ripple */}
          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            {showTransOverlay && (
              <AgriRippleLoader
                variant="contained"
                exiting={transOverlayExiting}
                caption={chatTr("chat.convertingChat", {
                  lang: LANGUAGE_LABELS[chatLanguage].native,
                })}
              />
            )}

            <div
              ref={scrollRef}
              className="agri-thin-scrollbar flex-1 space-y-4 overflow-y-auto overscroll-y-contain px-3 pt-3.5 pb-6 sm:px-6 sm:pt-5 sm:pb-8"
            >
              {chatLoadError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-900 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  <span className="flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    {chatLoadError}
                  </span>
                  <button
                    type="button"
                    onClick={() => void refreshChatHistory(true)}
                    className="rounded-full bg-[#064E3B] px-3 py-1 text-[11px] font-bold text-white dark:bg-emerald-600"
                  >
                    {t.common.retry}
                  </button>
                </div>
              )}

              {chatLoading && visibleMessages.length === 0 ? (
                <AgriRippleLoader variant="contained" />
              ) : visibleMessages.length === 0 ? (
              <div className="flex min-h-full flex-col">
                <div className="my-auto flex flex-col items-center justify-start pt-4 pb-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-gradient-to-br from-[#064E3B] to-teal-600 text-white shadow-md">
                  <Bot className="h-7 w-7" />
                </div>
                <h2 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-slate-50 sm:text-xl">
                  {tChat.chat.readyTitle}
                </h2>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                  {tChat("chat.readyDesc", {
                    lang: LANGUAGE_LABELS[chatLanguage].native,
                  })}
                </p>

                <div className="mt-5 grid w-full max-w-2xl grid-cols-1 gap-3 text-left sm:grid-cols-2">
                  {promptCategories.map(({ id, Icon, tone, title, prompt }) => (
                    <button
                      key={id}
                      type="button"
                      disabled={sending}
                      onClick={() => sendMessage(prompt)}
                      className="glass-panel group flex items-start gap-3 rounded-[24px] p-4 text-left transition-transform duration-150 hover:-translate-y-0.5 hover:border-emerald-500/40 active:scale-[0.98] disabled:opacity-50"
                    >
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${tone}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-slate-900 group-hover:text-[#064E3B] dark:text-slate-50 dark:group-hover:text-emerald-300">
                          {title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-slate-600 dark:text-slate-300">
                          {prompt}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
                </div>
              </div>
            ) : (
              visibleMessages.map((msg) => {
                const isUser = msg.role === "user";
                const isSpeaking = speakingId === msg.id;
                const isCopied = copiedId === msg.id;
                const displayedContent =
                  chatTranslations[chatLanguage]?.[msg.id] ?? msg.content;
                const showFollowUps = !isUser && msg.id === lastAssistantId;

                return (
                  <ChatMessageBubble
                    key={msg.id}
                    msg={msg}
                    displayedContent={displayedContent}
                    isSpeaking={isSpeaking}
                    isCopied={isCopied}
                    showFollowUps={showFollowUps}
                    sending={sending}
                    followUpChips={followUpChips}
                    geminiAiLabel={tChat.chat.geminiAi}
                    copyLabel={tChat.chat.copyAnswer}
                    readAloudLabel={tChat.chat.readAloud}
                    stopReadingLabel={tChat.chat.stopReading}
                    shareReplyLabel={tChat.chat.shareReply}
                    followUpsTitle={tChat.chat.followUpsTitle}
                    displayName={displayName}
                    email={authUser?.email}
                    avatarUrl={avatarUrl}
                    onCopy={handleCopyBubble}
                    onToggleSpeak={toggleSpeak}
                    onShare={handleShareBubble}
                    onSendFollowUp={sendMessage}
                  />
                );
              })
            )}

            {sending && (
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#064E3B] to-teal-600 text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="inline-flex items-center gap-2.5 rounded-[24px] rounded-bl-md border border-slate-200/80 bg-white/92 px-5 py-3 text-xs font-semibold text-slate-700 dark:border-white/[0.12] dark:bg-[#161F2A] dark:text-slate-200">
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    <span
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600 dark:bg-emerald-400"
                      style={{ animationDelay: "120ms" }}
                    />
                    <span
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600 dark:bg-emerald-400"
                      style={{ animationDelay: "240ms" }}
                    />
                  </span>
                  <span>{tChat.chat.thinking}</span>
                </div>
              </div>
            )}
            <div ref={bottomAnchorRef} className="h-2 shrink-0" />
            </div>
          </div>

          {chatError && (
            <div
              role="alert"
              className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-900 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-200"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{chatError}</span>
              </div>
              <button
                type="button"
                disabled={sending}
                onClick={() => void retryLastChatMessage()}
                className="inline-flex items-center gap-1 rounded-full bg-[#064E3B] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#043b2d] disabled:opacity-50 dark:bg-emerald-600"
              >
                <RefreshCw className="h-3 w-3" />
                {t.common.retry}
              </button>
            </div>
          )}

          {voiceNotice && (
            <div className="shrink-0 border-t border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-medium text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200">
              {voiceNotice}
            </div>
          )}

          {/* Isolated Single-Line Minimal Ask Bar Composer */}
          <CopilotComposer
            draftSeed={chatDraft}
            sending={sending}
            speechLang={LANGUAGE_LABELS[chatLanguage].speechLang}
            speakQueryLabel={tChat.chat.speakQuery}
            listeningLabel={tChat.chat.listening}
            placeholderLabel={tChat.chat.placeholder}
            sendLabel={tChat.chat.send}
            voiceNotSupportedLabel={tChat.chat.voiceNotSupported}
            onSend={sendMessage}
            onVoiceNotice={setVoiceNotice}
          />
        </section>
      </div>

      {/* Portal: Scoped Chat Language Dropdown */}
      {isClient &&
        langMenuOpen &&
        langMenuRect &&
        createPortal(
          <div
            ref={langPopoverRef}
            role="listbox"
            aria-label={t.chat.chatLanguage}
            style={{ top: langMenuRect.top, right: langMenuRect.right }}
            className="fixed z-[90] w-48 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 text-slate-900 shadow-2xl dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-100"
          >
            {(["en", "hi", "bn"] as const).map((code) => {
              const info = LANGUAGE_LABELS[code];
              const active = chatLanguage === code;
              return (
                <button
                  key={code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setChatLanguage(code);
                    setLangMenuOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors ${
                    active
                      ? "bg-emerald-50 text-[#064E3B] dark:bg-emerald-500/20 dark:text-emerald-300"
                      : "hover:bg-slate-100 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  <span>
                    {info.native}{" "}
                    <span className="text-[10px] opacity-70">
                      ({info.code})
                    </span>
                  </span>
                  {active && (
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}

      {/* Portal: ChatGPT/Gemini-Style 3-Dot (...) Row Action Menu */}
      {isClient &&
        rowMenuState &&
        createPortal(
          <div
            ref={rowMenuPopoverRef}
            role="menu"
            style={{ top: rowMenuState.top, left: rowMenuState.left }}
            className="fixed z-[90] min-w-[186px] rounded-2xl border border-slate-200/80 bg-white p-1.5 text-slate-900 shadow-2xl dark:border-white/[0.15] dark:bg-[#1A2430] dark:text-slate-100"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                togglePinChatSession(rowMenuState.session.id);
                setRowMenuState(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-slate-800 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:text-slate-100 dark:hover:bg-white/[0.08] dark:hover:text-emerald-300"
            >
              {rowMenuState.session.pinned ? (
                <>
                  <PinOff className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.chat.unpinChat}</span>
                </>
              ) : (
                <>
                  <Pin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.chat.pinChat}</span>
                </>
              )}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setRenamingSessionId(rowMenuState.session.id);
                setRenameDraft(rowMenuState.session.title);
                setRowMenuState(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-slate-800 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:text-slate-100 dark:hover:bg-white/[0.08] dark:hover:text-emerald-300"
            >
              <Pencil className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span>{t.chat.renameChat}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setShareTarget({
                  id: rowMenuState.session.id,
                  title: rowMenuState.session.title,
                  messages: rowMenuState.session.messages,
                });
                setRowMenuState(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-slate-800 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:text-slate-100 dark:hover:bg-white/[0.08] dark:hover:text-emerald-300"
            >
              <Share2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              <span>{t.chat.shareChat}</span>
            </button>

            <div className="my-1 border-t border-slate-200/80 dark:border-white/[0.1]" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                const targetId = rowMenuState.session.id;
                setRowMenuState(null);
                void handleDeleteSession(targetId);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.chat.deleteChat}</span>
            </button>
          </div>,
          document.body
        )}

      {/* Portal: Share Chat Modal */}
      {isClient &&
        shareTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
            onClick={() => setShareTarget(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-t-[28px] border border-slate-200/80 bg-white p-5 text-slate-900 shadow-2xl dark:border-white/[0.14] dark:bg-[#111820] dark:text-slate-50 sm:rounded-[28px]"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-extrabold">
                  <Share2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  {t.chat.shareChat}
                </h3>
                <button
                  type="button"
                  onClick={() => setShareTarget(null)}
                  className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                {shareTarget.title}
              </p>

              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    void handleCopyText(
                      "transcript",
                      formatTranscript(shareTarget.title, shareTarget.messages),
                      tChat.chat.transcriptCopiedToast
                    );
                    setShareTarget(null);
                  }}
                  className="flex min-h-[44px] w-full items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 transition-colors hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-100 dark:hover:bg-white/10"
                >
                  <Copy className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.chat.copyTranscript}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleShareViaWhatsApp(
                      shareTarget.title,
                      shareTarget.messages
                    )
                  }
                  className="flex min-h-[44px] w-full items-center gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/12 px-4 py-2.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  <Share2 className="h-4 w-4" />
                  <span>{t.chat.shareWhatsApp}</span>
                </button>

                {canNativeShare && (
                  <button
                    type="button"
                    onClick={() =>
                      void handleNativeShare(
                        shareTarget.title,
                        shareTarget.messages
                      )
                    }
                    className="flex min-h-[44px] w-full items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 transition-colors hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#1A2430] dark:text-slate-100 dark:hover:bg-white/10"
                  >
                    <Globe className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                    <span>{t.chat.nativeShare}</span>
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
