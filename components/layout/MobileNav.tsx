"use client";

import { AnimatePresence, m } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Suspense, useEffect, useId, useState } from "react";

import { useI18n } from "@/providers/I18nProvider";

import { ActiveNavLinks, NavLinkList } from "./NavLinks";

/** Hamburger menu for < md screens (navigation + language picker). */
export function MobileNav() {
  const { dict } = useI18n();
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? dict.nav.closeMenu : dict.nav.openMenu}
        className="flex h-10 w-10 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10"
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <Menu className="h-6 w-6" aria-hidden="true" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <m.div
              className="fixed inset-0 top-16 z-40 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              aria-hidden="true"
            />
            <m.nav
              id={panelId}
              aria-label={dict.nav.mobile}
              className="fixed inset-x-0 top-16 z-50 border-b border-border bg-background/98 px-4 pt-2 pb-6 shadow-modal"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <Suspense
                fallback={
                  <NavLinkList
                    pathname={null}
                    orientation="vertical"
                    onNavigate={close}
                  />
                }
              >
                <ActiveNavLinks orientation="vertical" onNavigate={close} />
              </Suspense>
            </m.nav>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
