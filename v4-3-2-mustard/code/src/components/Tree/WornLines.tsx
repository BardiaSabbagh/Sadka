import { useId, type ReactNode, type RefObject } from "react";
import type { Worn } from "@/lib/pixels/worn";
import type { Branch, Shape } from "./measure";
import styles from "./Tree.module.css";

type Props = {
  shape: Shape;
  /** Uncovers the line down to its growing end; Tree.tsx moves its edge. */
  trunk: RefObject<SVGRectElement | null>;
  /** The same for the piece that leaves to the left. */
  exit: RefObject<SVGRectElement | null>;
};

/** The line after a pixel transition: the same paths, partly or wholly turned into squares. */
export function WornLines({ shape, trunk, exit }: Props) {
  const id = useId();
  const { width, height } = shape;
  return (
    <>
      <clipPath id={`${id}trunk`}>
        <rect ref={trunk} x={-100} y={0} width={width + 200} height={0} />
      </clipPath>
      <clipPath id={`${id}exit`}>
        <rect ref={exit} x={width} y={0} width={width} height={height} />
      </clipPath>
      {shape.branches.map((branch, i) => (
        <WornBranch key={`branch-${i}`} id={`${id}${i}`} branch={branch} />
      ))}
      <g clipPath={`url(#${id}trunk)`}>
        {shape.worn!.trunk.map((worn, i) => (
          <Pieces key={`trunk-${i}`} worn={worn} />
        ))}
      </g>
      {shape.worn!.exit && (
        <g clipPath={`url(#${id}exit)`}>
          <Pieces worn={shape.worn!.exit} />
        </g>
      )}
    </>
  );
}

/** Grows like any other branch: the growing stroke is the mask that uncovers the pieces. */
function WornBranch({ id, branch }: { id: string; branch: Branch }): ReactNode {
  const { d, at, twig, worn } = branch;
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" {...worn!.box}>
        <path className={`${styles.branch} ${styles.uncover}`} d={d} pathLength={1} data-at={at} />
      </mask>
      <g mask={`url(#${id})`}>
        <Pieces worn={worn!} twig={twig} />
      </g>
    </>
  );
}

function Pieces({ worn, twig }: { worn: Worn; twig?: boolean }) {
  return (
    <>
      <path className={styles.smooth} d={worn.smooth} data-twig={twig} />
      <path className={styles.bits} d={worn.bits} />
      <path className={`${styles.bits} ${styles.loose}`} d={worn.loose} />
    </>
  );
}
