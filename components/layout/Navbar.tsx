"use client";

import { Suspense, useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";

import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { ActiveNavLinks, NavLinkList } from "./NavLinks";
import { SearchShortcut } from "./SearchShortcut";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function useScrolled(threshold = 24): boolean {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > threshold,
    () => false,
  );
}

/** Fixed top navigation; transparent over heroes, solid once the page scrolls. */
export function Navbar() {
  const scrolled = useScrolled();
  const { dict } = useI18n();

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-16 transition-[background-color,border-color] duration-300",
        scrolled
          ? "border-b border-white/5 bg-background/95 backdrop-blur-md"
          : "border-b border-transparent bg-gradient-to-b from-black/85 via-black/40 to-transparent",
      )}
    >
      <div className="mx-auto flex h-full max-w-[1920px] items-center gap-6 px-4 sm:px-6 lg:gap-10 lg:px-12">
        <Logo label={dict.nav.homeLink} />
        <nav aria-label={dict.nav.main} className="hidden md:block">
          <Suspense fallback={<NavLinkList pathname={null} />}>
            <ActiveNavLinks />
          </Suspense>
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <SearchShortcut />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
