import { LOGO_PATHS, LOGOTYPE_MARK, LOGOTYPE_VIEWBOX, LOGOTYPE_WORD } from "@/lib/logo";

/** The full logo, in the current text colour. */
export function Logotype({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={LOGOTYPE_VIEWBOX} fill="currentColor" aria-hidden="true">
      <g transform={LOGOTYPE_MARK}>
        {LOGO_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={LOGOTYPE_WORD} />
    </svg>
  );
}
