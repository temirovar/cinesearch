import { Link } from "@/components/i18n/LocalizedLink";
import { cn } from "@/lib/utils";

export function Logo({ label, className }: { label: string; className?: string }) {
  return (
    <Link
      href="/"
      aria-label={label}
      className={cn(
        "shrink-0 text-2xl font-black tracking-tight text-primary uppercase",
        className,
      )}
    >
      Cine<span className="text-white">Search</span>
    </Link>
  );
}
