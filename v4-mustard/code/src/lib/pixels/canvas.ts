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
