import { emblems, type EmblemName } from "@/lib/pixels/emblems";

/** Pixel-art avatar. */
export function Emblem({ name, className }: { name: EmblemName; className?: string }) {
  return (
    <svg className={className} viewBox="-3 -3 17 17" aria-hidden="true">
      <rect x="-3" y="-3" width="17" height="17" fill="#351018" />
      {emblems[name].flatMap((row, y) =>
        [...row].map((pixel, x) =>
          pixel === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="0.9"
              height="0.9"
              fill={pixel === "+" ? "#ff526b" : "#ede1c3"}
            />
          ),
        ),
      )}
    </svg>
  );
}
