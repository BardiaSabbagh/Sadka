import { emblems, type EmblemName } from "@/lib/emblems";

export function Emblem({ name, className }: { name: EmblemName; className?: string }) {
  const emblem: { shape: string; cuts?: string } = emblems[name];
  return (
    <svg className={className} viewBox="0 0 24 24" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={emblem.shape} fill="currentColor" stroke="currentColor" strokeWidth="1.5" />
      {emblem.cuts && <path d={emblem.cuts} fill="none" stroke="var(--bg)" strokeWidth="1" />}
    </svg>
  );
}
