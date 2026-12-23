/** Team avatars on a 24 × 24 grid: a filled shape and, if needed, lines cut into it. */
export const emblems = {
  crown: { shape: "M3 7l4.8 4L12 4l4.2 7L21 7l-2 9H5zM5 20h14" },
  gem: { shape: "M7 4h10l4 6-9 11L3 10z", cuts: "M3 10h18M9 10l3 11 3-11M9 10l3-6 3 6" },
  cursor: { shape: "M5 3l15 8-6.5 2.2L10 20z" },
  bolt: { shape: "M13.5 2L5 14h6l-1 8 9-12.5h-6.5z" },
} satisfies Record<string, { shape: string; cuts?: string }>;

export type EmblemName = keyof typeof emblems;
