"use client";

import { AnimatePresence, m } from "framer-motion";
import {
  BookmarkCheck,
  BookmarkMinus,
  CircleAlert,
  Heart,
  HeartOff,
  Info,
  Link2,
  X,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";
import type { ToastIcon, ToastMessage } from "@/providers/ToastProvider";

const ICONS: Record<ToastIcon, LucideIcon> = {
  watchlist: BookmarkCheck,
  "watchlist-remove": BookmarkMinus,
  favorite: Heart,
  "favorite-remove": HeartOff,
  link: Link2,
  error: CircleAlert,
  info: Info,
};

const ACCENT: Record<ToastMessage["variant"], string> = {
  success: "text-success",
  error: "text-primary",
  info: "text-muted",
};

interface ToastViewportProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

/** Renders the toast stack; announced politely (errors assertively) to screen readers. */
export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  const { dict } = useI18n();
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[110] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-6 sm:items-end"
      aria-live="polite"
      aria-relevant="additions"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon =
            ICONS[toast.icon ?? (toast.variant === "error" ? "error" : "info")];
          return (
            <m.div
              key={toast.id}
              role={toast.variant === "error" ? "alert" : "status"}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.15 } }}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border border-border bg-surface-elevated/95 px-4 py-3 shadow-modal backdrop-blur"
            >
              <Icon
                className={cn(
                  "mt-0.5 h-5 w-5 shrink-0",
                  ACCENT[toast.variant],
                  toast.icon === "favorite" && "fill-primary text-primary",
                )}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{toast.title}</p>
                {toast.description && (
                  <p className="truncate text-xs text-muted">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="-mr-1 rounded p-1 text-muted transition-colors hover:text-white"
                aria-label={dict.common.dismissNotification}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </m.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
