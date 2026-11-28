"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { useI18n } from "@/providers/I18nProvider";

import { Button, type ButtonVariant } from "./Button";

interface RetryButtonProps {
  /** Custom retry handler; defaults to re-rendering the current route on the server. */
  onRetry?: () => void;
  label?: string;
  variant?: ButtonVariant;
}

export function RetryButton({ onRetry, label, variant = "secondary" }: RetryButtonProps) {
  const router = useRouter();
  const { dict } = useI18n();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant={variant}
      loading={isPending}
      leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
      onClick={() => {
        if (onRetry) onRetry();
        else startTransition(() => router.refresh());
      }}
    >
      {label ?? dict.common.tryAgain}
    </Button>
  );
}
