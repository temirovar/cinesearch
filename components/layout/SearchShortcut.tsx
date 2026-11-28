"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { Link } from "@/components/i18n/LocalizedLink";
import { Kbd } from "@/components/ui/Kbd";
import { localizePath, stripLocale } from "@/lib/i18n/config";
import { fmt } from "@/lib/i18n/format";
import { useI18n } from "@/providers/I18nProvider";

export const FOCUS_SEARCH_EVENT = "cinesearch:focus-search";

const subscribe = () => () => {};
const isApplePlatform = () => /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent);

/** "⌘" on Apple devices, "Ctrl" elsewhere (Ctrl on the server to keep hydration stable). */
export function useModifierKeyLabel(): string {
  const apple = useSyncExternalStore(subscribe, isApplePlatform, () => false);
  return apple ? "⌘" : "Ctrl";
}

/** Navbar search entry point + global Ctrl/⌘+K shortcut. */
export function SearchShortcut() {
  const router = useRouter();
  const { locale, dict } = useI18n();
  const modifier = useModifierKeyLabel();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (stripLocale(window.location.pathname).path === "/search") {
        window.dispatchEvent(new Event(FOCUS_SEARCH_EVENT));
      } else {
        router.push(localizePath("/search", locale));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, locale]);

  return (
    <Link
      href="/search"
      className="flex h-10 items-center gap-2 rounded-md px-2 text-muted transition-colors hover:bg-white/10 hover:text-white sm:border sm:border-white/15 sm:px-3"
      aria-label={fmt(dict.nav.searchShortcut, { key: modifier })}
    >
      <Search className="h-5 w-5" aria-hidden="true" />
      <span className="hidden text-sm sm:inline">{dict.nav.search}</span>
      <span className="hidden items-center gap-0.5 lg:flex" aria-hidden="true">
        <Kbd>{modifier}</Kbd>
        <Kbd>K</Kbd>
      </span>
    </Link>
  );
}
