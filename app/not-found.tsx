import type { Metadata } from "next";
import { Compass, Home, Search } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n();
  return { title: dict.meta.notFoundTitle, robots: { index: false } };
}

export default async function NotFound() {
  const { dict } = await getI18n();
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-4 px-4 pt-24 text-center">
      <p className="text-7xl font-black tracking-tighter text-primary sm:text-8xl">404</p>
      <h1 className="text-2xl font-bold text-white sm:text-3xl">
        {dict.errors.notFoundHeading}
      </h1>
      <p className="text-sm text-muted">{dict.errors.notFoundText}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" leftIcon={<Home className="h-4 w-4" aria-hidden="true" />}>
          {dict.errors.home}
        </ButtonLink>
        <ButtonLink
          href="/search"
          variant="secondary"
          leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
        >
          {dict.nav.search}
        </ButtonLink>
        <ButtonLink
          href="/discover"
          variant="ghost"
          leftIcon={<Compass className="h-4 w-4" aria-hidden="true" />}
        >
          {dict.nav.discover}
        </ButtonLink>
      </div>
    </div>
  );
}
