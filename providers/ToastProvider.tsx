"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ToastViewport } from "@/components/ui/Toast";

export type ToastVariant = "success" | "error" | "info";

export type ToastIcon =
  | "watchlist"
  | "watchlist-remove"
  | "favorite"
  | "favorite-remove"
  | "link"
  | "error"
  | "info";

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  icon?: ToastIcon;
  /** Milliseconds before auto-dismiss. */
  duration?: number;
}

export interface ToastMessage extends Required<
  Pick<ToastOptions, "title" | "variant" | "duration">
> {
  id: number;
  description?: string;
  icon?: ToastIcon;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => void;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);
const MAX_VISIBLE = 3;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const toast = useCallback(
    ({ title, description, variant = "info", icon, duration = 3200 }: ToastOptions) => {
      const id = nextId.current++;
      setToasts((current) =>
        [...current, { id, title, description, variant, icon, duration }].slice(
          -MAX_VISIBLE,
        ),
      );
      timers.current.set(
        id,
        window.setTimeout(() => dismiss(id), duration),
      );
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>.");
  return context;
}
