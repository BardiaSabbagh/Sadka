import type { PixelField } from "./PixelField";

/** Canvas pixels per CSS pixel. */
export const pixelRatio = () => Math.min(2, window.devicePixelRatio || 1);

/** Sizes the canvas for the screen's pixel density and returns a context in CSS pixels. */
export function fitCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  const dpr = pixelRatio();
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/**
 * Feeds mouse and finger positions to a field. Touch uses touchmove because the browser
 * cancels pointer events as soon as a finger starts scrolling.
 * `map` converts viewport coordinates into the field's own coordinates.
 */
export function trackPointer(
  target: HTMLElement,
  field: PixelField,
  map: (clientX: number, clientY: number) => { x: number; y: number },
) {
  const clear = () => {
    field.pointer = null;
  };
  const onMouse = (e: PointerEvent) => {
    if (e.pointerType !== "touch") field.pointer = map(e.clientX, e.clientY);
  };
  const onTouch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) field.pointer = map(t.clientX, t.clientY);
  };
  const passive = { passive: true } as const;
  target.addEventListener("pointermove", onMouse);
  target.addEventListener("pointerleave", clear);
  target.addEventListener("touchstart", onTouch, passive);
  target.addEventListener("touchmove", onTouch, passive);
  target.addEventListener("touchend", clear);
  target.addEventListener("touchcancel", clear);
  return () => {
    target.removeEventListener("pointermove", onMouse);
    target.removeEventListener("pointerleave", clear);
    target.removeEventListener("touchstart", onTouch);
    target.removeEventListener("touchmove", onTouch);
    target.removeEventListener("touchend", clear);
    target.removeEventListener("touchcancel", clear);
  };
}
