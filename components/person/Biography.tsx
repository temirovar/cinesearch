"use client";

import { useState } from "react";

import { fmt } from "@/lib/i18n/format";
import { useI18n } from "@/providers/I18nProvider";

const COLLAPSED_PARAGRAPHS = 2;
const COLLAPSED_CHARS = 700;

/** Biography with expand / collapse for long texts. */
export function Biography({ text, name }: { text: string; name: string }) {
  const { dict } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const paragraphs = text
    .split(/\n{2,}|\r\n\r\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) {
    return <p className="text-sm text-muted">{fmt(dict.person.noBiography, { name })}</p>;
  }

  const long = paragraphs.length > COLLAPSED_PARAGRAPHS || text.length > COLLAPSED_CHARS;
  let visible = paragraphs;
  if (long && !expanded) {
    visible = paragraphs.slice(0, COLLAPSED_PARAGRAPHS);
    const joined = visible.join("\n\n");
    if (joined.length > COLLAPSED_CHARS)
      visible = [`${joined.slice(0, COLLAPSED_CHARS).trimEnd()}…`];
  }

  return (
    <div>
      <div
        id="person-biography"
        className="space-y-3 text-sm leading-relaxed text-white/85 sm:text-base"
      >
        {visible.map((paragraph, index) => (
          <p key={index} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </div>
      {long && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls="person-biography"
          className="mt-3 text-sm font-semibold text-white underline-offset-2 hover:underline"
        >
          {expanded ? dict.common.showLess : dict.common.readMore}
        </button>
      )}
    </div>
  );
}
