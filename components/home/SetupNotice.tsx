import { KeyRound } from "lucide-react";
import { Fragment, type ReactNode } from "react";

import { getI18n } from "@/lib/i18n/server";

const codeClass = "rounded bg-black/40 px-1.5 py-0.5 text-white";

/** Interpolate `{name}` placeholders with React nodes. */
function rich(template: string, nodes: Record<string, ReactNode>): ReactNode[] {
  return template.split(/(\{\w+\})/g).map((part, index) => {
    const key = /^\{(\w+)\}$/.exec(part)?.[1];
    return <Fragment key={index}>{key && key in nodes ? nodes[key] : part}</Fragment>;
  });
}

/** Shown instead of TMDB content when the server has no TMDB credentials. */
export async function SetupNotice() {
  const { dict } = await getI18n();
  const t = dict.setup;

  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-border bg-surface p-6 sm:p-8">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/15">
          <KeyRound className="h-5 w-5 text-primary" aria-hidden="true" />
        </span>
        <h2 className="text-xl font-bold text-white">{t.title}</h2>
      </div>
      <p className="text-sm text-muted">{t.intro}</p>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted">
        <li>
          {t.step1}{" "}
          <a
            href="https://www.themoviedb.org/settings/api"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-white underline underline-offset-2"
          >
            themoviedb.org/settings/api
          </a>
          .
        </li>
        <li>
          {rich(t.step2, {
            example: <code className={codeClass}>.env.example</code>,
            local: <code className={codeClass}>.env.local</code>,
            variable: <code className={codeClass}>TMDB_ACCESS_TOKEN</code>,
          })}
        </li>
        <li>{t.step3}</li>
      </ol>
    </div>
  );
}
