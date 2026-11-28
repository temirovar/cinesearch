import { Link } from "@/components/i18n/LocalizedLink";
import { NAV_LINKS, TMDB_ATTRIBUTION } from "@/lib/constants";
import { fmt } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { getToday } from "@/lib/tmdb";

export async function Footer() {
  const [{ dict }, today] = await Promise.all([getI18n(), getToday()]);
  const year = today.slice(0, 4);

  const internal = [
    { href: "/discover?type=movie", label: dict.footer.browseMovies },
    { href: "/discover?type=tv", label: dict.footer.browseTv },
  ];
  const external = [
    { href: "https://www.themoviedb.org/", label: "TMDB" },
    { href: "https://developer.themoviedb.org/docs", label: dict.footer.tmdbApi },
  ];
  const linkClass = "text-sm text-muted transition-colors hover:text-white";

  return (
    <footer className="mt-16 border-t border-border bg-background">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-12">
        <div className="space-y-4">
          <p className="text-2xl font-black tracking-tight text-primary uppercase">
            Cine<span className="text-white">Search</span>
          </p>
          <p className="max-w-sm text-sm text-muted">{dict.footer.tagline}</p>
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-[#90cea1] via-[#3cbec9] to-[#00b3e5] px-3 py-1.5 text-sm font-black tracking-wider text-[#0d253f]"
            aria-label={dict.footer.tmdbLink}
          >
            TMDB
          </a>
          <p className="max-w-sm text-xs text-subtle" lang="en">
            {TMDB_ATTRIBUTION}
          </p>
        </div>

        <nav aria-label={dict.footer.explore}>
          <p className="mb-3 text-sm font-semibold text-white">{dict.footer.explore}</p>
          <ul className="space-y-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {dict.nav[link.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="mb-3 text-sm font-semibold text-white">{dict.footer.more}</p>
          <ul className="space-y-2">
            {internal.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
            {external.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {link.label}
                  <span className="sr-only"> {dict.common.opensNewTab}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-[1600px] px-4 py-5 text-xs text-subtle sm:px-6 lg:px-12">
          {fmt(dict.footer.copyright, { year })}
        </p>
      </div>
    </footer>
  );
}
