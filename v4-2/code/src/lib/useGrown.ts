"use client";

import { useEffect, useState, type RefObject } from "react";

/** True once the branch of this `data-branch` element has arrived. For what CSS alone cannot do. */
export function useGrown(ref: RefObject<HTMLElement | null>) {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const arrive = () => setGrown(true);
    if (el.dataset.grown) arrive();
    el.addEventListener("grown", arrive);
    return () => el.removeEventListener("grown", arrive);
  }, [ref]);
  return grown;
}
