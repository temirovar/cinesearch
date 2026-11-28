"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ApiError, fetchDiscover } from "@/lib/api-client";
import { localizePath } from "@/lib/i18n/config";
import { useI18n } from "@/providers/I18nProvider";
import { useToast } from "@/providers/ToastProvider";
import type { DiscoverFilters } from "@/types/tmdb";

/** Random picks come from the first N pages so "lucky" titles stay reasonably relevant. */
const MAX_LUCKY_PAGE = 20;

/** "Feeling Lucky": open a random title that matches the given filters. */
export function useFeelingLucky() {
  const router = useRouter();
  const { locale, dict } = useI18n();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  const run = async (filters: DiscoverFilters) => {
    setPending(true);
    try {
      const first = await fetchDiscover(filters, 1, locale);
      const pages = Math.min(first.totalPages, MAX_LUCKY_PAGE);
      if (pages === 0 || first.results.length === 0) {
        toast({ title: dict.discover.luckyNoMatch, variant: "error", icon: "error" });
        return;
      }
      const page = 1 + Math.floor(Math.random() * pages);
      const data = page === 1 ? first : await fetchDiscover(filters, page, locale);
      const pool = data.results.length > 0 ? data.results : first.results;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      router.push(localizePath(`/${pick.mediaType}/${pick.id}`, locale));
    } catch (error) {
      toast({
        title: dict.discover.luckyFailed,
        description:
          error instanceof ApiError
            ? (dict.errors.api[error.code] ?? error.message)
            : undefined,
        variant: "error",
        icon: "error",
      });
    } finally {
      setPending(false);
    }
  };

  return { pending, run };
}
