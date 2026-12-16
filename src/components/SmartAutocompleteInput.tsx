"use client";

import React, {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { Loader2, MapPin, Sprout, X } from "lucide-react";
import type { SearchSuggestionItem } from "@/lib/searchCatalog";

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface SmartAutocompleteInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onSelectSuggestion?: (item: SearchSuggestionItem) => void;
  getSuggestions: (query: string) => SearchSuggestionItem[];
  onQueryRemote?: (query: string) => Promise<SearchSuggestionItem[]>;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  inputClassName?: string;
  rightSlot?: React.ReactNode;
  leftIcon?: React.ReactNode;
  clearLabel?: string;
  showClear?: boolean;
  onEnterKey?: () => void;
}

export function SmartAutocompleteInput({
  id,
  value,
  onChange,
  onSelectSuggestion,
  getSuggestions,
  onQueryRemote,
  placeholder,
  ariaLabel,
  className = "",
  inputClassName = "",
  rightSlot,
  leftIcon,
  clearLabel = "Clear",
  showClear = true,
  onEnterKey,
}: SmartAutocompleteInputProps) {
  const isClient = useIsClient();
  const listId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const remoteTimerRef = useRef<number | null>(null);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [remoteItems, setRemoteItems] = useState<SearchSuggestionItem[]>([]);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [rect, setRect] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const localItems = getSuggestions(value);
  const mergedItems = React.useMemo(() => {
    const map = new Map<string, SearchSuggestionItem>();
    for (const item of localItems) {
      map.set(item.value.toLowerCase(), item);
    }
    for (const item of remoteItems) {
      if (!map.has(item.value.toLowerCase())) {
        map.set(item.value.toLowerCase(), item);
      }
    }
    return Array.from(map.values()).slice(0, 8);
  }, [localItems, remoteItems]);

  const updateRect = () => {
    if (!wrapperRef.current) return;
    const r = wrapperRef.current.getBoundingClientRect();
    setRect({
      top: r.bottom + 6,
      left: Math.max(8, Math.min(r.left, window.innerWidth - Math.max(r.width, 240) - 8)),
      width: Math.max(r.width, 220),
    });
  };

  useEffect(() => {
    if (!open) return;
    const handleDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        wrapperRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleScrollOrResize = () => updateRect();
    document.addEventListener("mousedown", handleDocClick);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleDocClick);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (remoteTimerRef.current) {
        window.clearTimeout(remoteTimerRef.current);
      }
    };
  }, []);

  const handleInputChange = (nextVal: string) => {
    onChange(nextVal);
    setActiveIndex(0);
    updateRect();
    setOpen(true);

    if (remoteTimerRef.current) {
      window.clearTimeout(remoteTimerRef.current);
    }
    if (!onQueryRemote || nextVal.trim().length < 3) {
      setRemoteItems([]);
      setLoadingRemote(false);
      return;
    }

    remoteTimerRef.current = window.setTimeout(async () => {
      setLoadingRemote(true);
      try {
        const res = await onQueryRemote(nextVal.trim());
        setRemoteItems(res);
      } catch {
        setRemoteItems([]);
      } finally {
        setLoadingRemote(false);
      }
    }, 360);
  };

  const selectItem = (item: SearchSuggestionItem) => {
    onChange(item.value);
    onSelectSuggestion?.(item);
    setOpen(false);
    setRemoteItems([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        updateRect();
        setOpen(true);
      } else if (mergedItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % mergedItems.length);
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (open && mergedItems.length > 0) {
        setActiveIndex(
          (prev) => (prev - 1 + mergedItems.length) % mergedItems.length
        );
      }
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key === "Enter") {
      if (open && mergedItems[activeIndex]) {
        e.preventDefault();
        selectItem(mergedItems[activeIndex]);
        return;
      }
      if (onEnterKey) {
        e.preventDefault();
        onEnterKey();
      }
    }
  };

  return (
    <div ref={wrapperRef} className={`relative min-w-0 ${className}`}>
      {leftIcon && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          {leftIcon}
        </span>
      )}

      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open && mergedItems.length > 0}
        aria-controls={listId}
        aria-activedescendant={
          open && mergedItems[activeIndex]
            ? `${listId}-opt-${activeIndex}`
            : undefined
        }
        aria-label={ariaLabel || placeholder}
        value={value}
        onFocus={() => {
          updateRect();
          setOpen(true);
        }}
        onChange={(e) => handleInputChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={inputClassName}
      />

      {showClear && value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            setRemoteItems([]);
            inputRef.current?.focus();
          }}
          aria-label={clearLabel}
          className={`absolute ${
            rightSlot ? "right-9" : "right-2"
          } top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      {rightSlot}

      {isClient &&
        open &&
        rect &&
        (mergedItems.length > 0 || loadingRemote) &&
        createPortal(
          <div
            ref={dropdownRef}
            id={listId}
            role="listbox"
            style={{ top: rect.top, left: rect.left, width: rect.width }}
            className="fixed z-[85] max-h-64 overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-2xl dark:border-white/[0.15] dark:bg-[#182633]"
          >
            {mergedItems.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  id={`${listId}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectItem(item);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors ${
                    active
                      ? "bg-emerald-50 text-[#064E3B] dark:bg-emerald-500/20 dark:text-emerald-200"
                      : "text-slate-800 hover:bg-slate-100/80 dark:text-slate-100 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {item.kind === "location" ? (
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Sprout className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{item.label}</p>
                      {item.subtitle && (
                        <p className="truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                  {item.badge && (
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-[#064E3B] dark:text-emerald-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
            {loadingRemote && (
              <div className="flex items-center gap-2 px-3 py-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <Loader2 className="h-3 w-3 animate-spin text-emerald-500" />
                <span>Searching...</span>
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
