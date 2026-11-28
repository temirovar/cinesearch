"use client";

import { usePathname } from "next/navigation";

import { Link } from "@/components/i18n/LocalizedLink";
import { NAV_LINKS } from "@/lib/constants";
import { stripLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";

/** Compares locale-less paths, so `/ru/discover` and `/discover` both match `/discover`. */
export function isActivePath(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  const { path } = stripLocale(pathname);
  return href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
}

interface NavLinkListProps {
  pathname: string | null;
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
}

/** Presentational list; `pathname` may be null while the route is still resolving. */
export function NavLinkList({
  pathname,
  orientation = "horizontal",
  onNavigate,
}: NavLinkListProps) {
  const { dict } = useI18n();
  const vertical = orientation === "vertical";
  return (
    <ul
      className={cn("flex", vertical ? "flex-col gap-1" : "items-center gap-5 lg:gap-6")}
    >
      {NAV_LINKS.map((link) => {
        const active = isActivePath(pathname, link.href);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "text-sm transition-colors",
                vertical
                  ? "block rounded-md px-3 py-3 text-base hover:bg-white/10"
                  : "py-2",
                active ? "font-semibold text-white" : "text-muted hover:text-white",
                vertical && active && "bg-white/10",
              )}
            >
              {dict.nav[link.key]}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Reads the current route; render inside <Suspense> (usePathname can suspend while prerendering). */
export function ActiveNavLinks(props: Omit<NavLinkListProps, "pathname">) {
  const pathname = usePathname();
  return <NavLinkList pathname={pathname} {...props} />;
}
