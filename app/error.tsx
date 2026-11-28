"use client";

import { Home, RefreshCw, TriangleAlert } from "lucide-react";
import { useEffect } from "react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { fmt } from "@/lib/i18n/format";
import { reportError } from "@/lib/monitoring";
import { useI18n } from "@/providers/I18nProvider";

export default function RouteError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const { dict } = useI18n();

  useEffect(() => {
    reportError(error, { digest: error.digest });
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-4 px-4 pt-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <TriangleAlert className="h-8 w-8 text-primary" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-bold text-white sm:text-3xl">{dict.errors.title}</h1>
      <p className="text-sm text-muted">{dict.errors.pageMessage}</p>
      {error.digest && (
        <p className="text-xs text-subtle">
          {fmt(dict.errors.reference, { digest: error.digest })}
        </p>
      )}
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Button
          onClick={() => retry()}
          leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
        >
          {dict.common.tryAgain}
        </Button>
        <ButtonLink
          href="/"
          variant="secondary"
          leftIcon={<Home className="h-4 w-4" aria-hidden="true" />}
        >
          {dict.errors.goHome}
        </ButtonLink>
      </div>
    </div>
  );
}
