import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface DetailSectionProps {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function DetailSection({
  title,
  children,
  action,
  className,
}: DetailSectionProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn("min-w-0", className)}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id={id} className="text-xl font-bold tracking-tight text-white sm:text-2xl">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Two-column "label: value" facts list used inside tabs. */
export function FactGrid({ facts }: { facts: { label: string; value: ReactNode }[] }) {
  const visible = facts.filter(
    (fact) => fact.value !== null && fact.value !== undefined && fact.value !== "",
  );
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {visible.map((fact) => (
        <div key={fact.label} className="border-b border-white/5 pb-3">
          <dt className="text-xs font-medium tracking-wide text-subtle uppercase">
            {fact.label}
          </dt>
          <dd className="mt-1 text-sm text-white">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
