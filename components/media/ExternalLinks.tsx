import { Globe } from "lucide-react";
import type { ComponentType, SVGProps } from "react";

import {
  FacebookIcon,
  ImdbIcon,
  InstagramIcon,
  XIcon,
} from "@/components/icons/BrandIcons";
import { getI18n } from "@/lib/i18n/server";
import type { ExternalIds } from "@/types/tmdb";

interface ExternalLinksProps {
  ids: ExternalIds | null;
  homepage?: string | null;
  /** IMDb path segment: "title" for movies/TV, "name" for people. */
  imdbKind?: "title" | "name";
}

interface LinkItem {
  label: string;
  href: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  wide?: boolean;
}

const SAFE_ID = /^[\w.@-]+$/;

function isHttpUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function ExternalLinks({
  ids,
  homepage,
  imdbKind = "title",
}: ExternalLinksProps) {
  const { dict } = await getI18n();
  const links: LinkItem[] = [];
  const imdb = ids?.imdb_id;
  if (imdb && SAFE_ID.test(imdb)) {
    links.push({
      label: "IMDb",
      href: `https://www.imdb.com/${imdbKind}/${imdb}/`,
      Icon: ImdbIcon,
      wide: true,
    });
  }
  if (isHttpUrl(homepage))
    links.push({ label: dict.detail.officialWebsite, href: homepage, Icon: Globe });
  if (ids?.facebook_id && SAFE_ID.test(ids.facebook_id)) {
    links.push({
      label: "Facebook",
      href: `https://www.facebook.com/${ids.facebook_id}`,
      Icon: FacebookIcon,
    });
  }
  if (ids?.twitter_id && SAFE_ID.test(ids.twitter_id)) {
    links.push({
      label: "X (Twitter)",
      href: `https://x.com/${ids.twitter_id}`,
      Icon: XIcon,
    });
  }
  if (ids?.instagram_id && SAFE_ID.test(ids.instagram_id)) {
    links.push({
      label: "Instagram",
      href: `https://www.instagram.com/${ids.instagram_id}/`,
      Icon: InstagramIcon,
    });
  }

  if (links.length === 0) return null;

  return (
    <ul className="flex flex-wrap items-center gap-2">
      {links.map(({ label, href, Icon, wide }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 items-center justify-center rounded-full bg-white/10 px-3 text-white transition-colors hover:bg-white/20"
            title={label}
            aria-label={`${label} ${dict.common.opensNewTab}`}
          >
            <Icon className={wide ? "h-5 w-10" : "h-5 w-5"} />
          </a>
        </li>
      ))}
    </ul>
  );
}
