"use client";

import { useCallback } from "react";

import { useI18n } from "@/providers/I18nProvider";
import { useToast } from "@/providers/ToastProvider";

interface ShareInput {
  title: string;
  text?: string;
  /** Defaults to the current page URL. */
  url?: string;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy approach (e.g. insecure context).
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Native Web Share when available, otherwise copy the link to the clipboard. */
export function useShare() {
  const { toast } = useToast();
  const { dict } = useI18n();

  return useCallback(
    async ({ title, text, url }: ShareInput) => {
      const shareUrl = url ?? window.location.href;
      const data: ShareData = { title, text, url: shareUrl };

      if (
        typeof navigator.share === "function" &&
        (!navigator.canShare || navigator.canShare(data))
      ) {
        try {
          await navigator.share(data);
          return;
        } catch (error) {
          // The user dismissed the share sheet — nothing to report.
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }

      if (await copyToClipboard(shareUrl)) {
        toast({ title: dict.toast.linkCopied, variant: "success", icon: "link" });
      } else {
        toast({
          title: dict.toast.copyFailed,
          description: shareUrl,
          variant: "error",
          icon: "error",
        });
      }
    },
    [toast, dict],
  );
}
