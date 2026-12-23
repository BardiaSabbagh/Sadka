import { LOGO_PATHS, LOGO_VIEWBOX } from "@/lib/pixels/logo";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} fill="currentColor" aria-hidden="true">
      {LOGO_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
