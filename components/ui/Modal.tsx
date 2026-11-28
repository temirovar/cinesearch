"use client";

import { AnimatePresence, m } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useIsClient } from "@/hooks/useIsClient";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

type ModalSize = "sm" | "md" | "lg" | "xl" | "video";
type ModalVariant = "center" | "sheet";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog; rendered as the heading unless `hideTitle`. */
  title: string;
  hideTitle?: boolean;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  /** `sheet` slides in from the side on mobile and is used for filter drawers. */
  variant?: ModalVariant;
  className?: string;
  bodyClassName?: string;
}

const sizeClasses: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  video: "max-w-5xl",
};

let openModalCount = 0;

function lockScroll() {
  openModalCount += 1;
  if (openModalCount === 1) {
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = "hidden";
    if (scrollbarWidth > 0)
      document.documentElement.style.paddingRight = `${scrollbarWidth}px`;
  }
}

function unlockScroll() {
  openModalCount = Math.max(0, openModalCount - 1);
  if (openModalCount === 0) {
    document.documentElement.style.overflow = "";
    document.documentElement.style.paddingRight = "";
  }
}

/**
 * Accessible modal dialog: portal, focus trap, ESC + backdrop close,
 * scroll lock, focus restoration and reduced-motion aware animations.
 */
export function Modal({
  open,
  onClose,
  title,
  hideTitle = false,
  description,
  children,
  footer,
  size = "md",
  variant = "center",
  className,
  bodyClassName,
}: ModalProps) {
  const isClient = useIsClient();
  const { dict } = useI18n();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lockScroll();

    const focusables = () =>
      Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (element) =>
          !element.hasAttribute("disabled") &&
          element.getAttribute("aria-hidden") !== "true",
      );

    const frame = window.requestAnimationFrame(() => {
      const [first] = focusables();
      (first ?? panelRef.current)?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const elements = focusables();
      if (elements.length === 0) {
        event.preventDefault();
        panelRef.current.focus();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panelRef.current.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (active === last || !panelRef.current.contains(active))
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    // Pull focus back if it escapes the dialog (e.g. via a mouse click on the page).
    const onFocusIn = (event: FocusEvent) => {
      if (
        panelRef.current &&
        event.target instanceof Node &&
        !panelRef.current.contains(event.target)
      ) {
        panelRef.current.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      unlockScroll();
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!isClient) return null;

  const isSheet = variant === "sheet";

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className={cn(
            "fixed inset-0 z-[100] flex",
            isSheet ? "justify-end" : "items-center justify-center p-3 sm:p-6",
          )}
        >
          <m.div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={() => onCloseRef.current()}
            aria-hidden="true"
          />
          <m.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            className={cn(
              "relative z-10 flex max-h-full w-full flex-col overflow-hidden bg-surface shadow-modal focus:outline-none",
              isSheet
                ? "h-full max-w-md border-l border-border"
                : cn("rounded-xl border border-border", sizeClasses[size]),
              className,
            )}
            initial={isSheet ? { x: "100%" } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={isSheet ? { x: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isSheet ? { x: "100%" } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
          >
            <div
              className={cn(
                "flex shrink-0 items-start justify-between gap-4",
                hideTitle
                  ? "absolute top-2 right-2 z-20"
                  : "border-b border-border px-5 py-4",
              )}
            >
              <div className={cn(hideTitle && "sr-only")}>
                <h2 id={titleId} className="text-lg font-semibold text-white">
                  {title}
                </h2>
                {description && (
                  <p id={descriptionId} className="mt-0.5 text-sm text-muted">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onCloseRef.current()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-white/20"
                aria-label={dict.common.closeDialog}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div
              className={cn(
                "min-h-0 flex-1 scrollbar-thin overflow-y-auto",
                !hideTitle && "px-5 py-4",
                bodyClassName,
              )}
            >
              {children}
            </div>
            {footer && (
              <div className="shrink-0 border-t border-border px-5 py-4">{footer}</div>
            )}
          </m.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
