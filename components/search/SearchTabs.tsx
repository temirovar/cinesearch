"use client";

import { SEARCH_TABS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";
import type { SearchType } from "@/types/tmdb";

interface SearchTabsProps {
  value: SearchType;
  onChange: (value: SearchType) => void;
  controls: string;
}

/** All / Movies / TV Shows / People filter tabs. */
export function SearchTabs({ value, onChange, controls }: SearchTabsProps) {
  const { dict } = useI18n();
  return (
    <div
      role="tablist"
      aria-label={dict.search.resultType}
      className="flex scrollbar-none gap-2 overflow-x-auto"
    >
      {SEARCH_TABS.map((tab) => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={controls}
            onClick={() => onChange(tab.value)}
            className={cn(
              "h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors",
              selected
                ? "border-white bg-white text-black"
                : "border-white/20 text-muted hover:border-white/50 hover:text-white",
            )}
          >
            {dict.common[tab.key]}
          </button>
        );
      })}
    </div>
  );
}
