"use client";

import { Search, X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

import {
  FOCUS_SEARCH_EVENT,
  useModifierKeyLabel,
} from "@/components/layout/SearchShortcut";
import { Kbd } from "@/components/ui/Kbd";
import { MAX_SEARCH_QUERY_LENGTH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  error?: string | null;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  error,
  className,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const modifier = useModifierKeyLabel();
  const { dict } = useI18n();

  useEffect(() => {
    const input = inputRef.current;
    // Focus on desktop-class devices only, so mobile keyboards don't pop up unasked.
    if (input && window.matchMedia("(pointer: fine)").matches) input.focus();

    const focus = () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    window.addEventListener(FOCUS_SEARCH_EVENT, focus);
    return () => window.removeEventListener(FOCUS_SEARCH_EVENT, focus);
  }, []);

  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(event) => {
        event.preventDefault();
        inputRef.current?.blur();
        onSubmit?.();
      }}
    >
      <label htmlFor="search-input" className="sr-only">
        {dict.search.inputLabel}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id="search-input"
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
        maxLength={MAX_SEARCH_QUERY_LENGTH}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value) {
            event.preventDefault();
            onChange("");
          }
        }}
        placeholder={dict.search.placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "h-14 w-full rounded-input border bg-surface pr-24 pl-12 text-base text-white transition-colors placeholder:text-subtle focus:outline-none",
          error
            ? "border-primary"
            : "border-border hover:border-white/40 focus:border-white",
        )}
      />
      <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-2">
        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange("");
              inputRef.current?.focus();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-white"
            aria-label={dict.search.clear}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <span className="hidden items-center gap-0.5 sm:flex" aria-hidden="true">
            <Kbd>{modifier}</Kbd>
            <Kbd>K</Kbd>
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-sm text-primary-text">
          {error}
        </p>
      )}
    </form>
  );
}
