"use client";

import { Dices, RotateCcw, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";

export interface FilterActionsProps {
  dirty: boolean;
  lucky: boolean;
  onApply: () => void;
  onReset: () => void;
  onLucky: () => void;
  className?: string;
}

export function FilterActions({
  dirty,
  lucky,
  onApply,
  onReset,
  onLucky,
  className,
}: FilterActionsProps) {
  const { dict } = useI18n();
  const t = dict.discover;
  return (
    <div className={cn("space-y-2", className)}>
      <Button
        className="w-full"
        onClick={onApply}
        disabled={!dirty}
        leftIcon={<SlidersHorizontal className="h-4 w-4" aria-hidden="true" />}
      >
        {t.apply}
      </Button>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          onClick={onReset}
          leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
        >
          {t.reset}
        </Button>
        <Button
          variant="secondary"
          onClick={onLucky}
          loading={lucky}
          leftIcon={<Dices className="h-4 w-4" aria-hidden="true" />}
          title={t.luckyHint}
        >
          {t.lucky}
        </Button>
      </div>
    </div>
  );
}
