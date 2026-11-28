"use client";

import { useI18n } from "@/providers/I18nProvider";

import { FilterActions, type FilterActionsProps } from "./FilterActions";
import { FilterControls, type FilterControlsProps } from "./FilterControls";

type FilterSidebarProps = FilterControlsProps & Omit<FilterActionsProps, "className">;

/** Desktop (≥ lg) filter column, sticky beside the results. */
export function FilterSidebar({
  dirty,
  lucky,
  onApply,
  onReset,
  onLucky,
  ...controls
}: FilterSidebarProps) {
  const { dict } = useI18n();
  return (
    <aside
      aria-label={dict.discover.filters}
      className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] w-72 shrink-0 flex-col self-start overflow-hidden rounded-xl border border-border bg-surface lg:flex"
    >
      <h2 className="border-b border-border px-5 py-4 text-base font-semibold text-white">
        {dict.discover.filters}
      </h2>
      <div className="min-h-0 flex-1 scrollbar-thin overflow-y-auto px-5 py-5">
        <FilterControls {...controls} />
      </div>
      <FilterActions
        className="border-t border-border p-4"
        dirty={dirty}
        lucky={lucky}
        onApply={onApply}
        onReset={onReset}
        onLucky={onLucky}
      />
    </aside>
  );
}
