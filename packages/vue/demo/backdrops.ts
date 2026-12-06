/** The pictures a preview's glass sits over, as the docs site has them. */

export type WallpaperName = "ventura" | "sonoma" | "ipad" | "sky";

export const WALLPAPERS: Record<WallpaperName, { title: string; src: string; thumb: string }> = {
  ventura: { title: "Ventura", src: "/demo/backdrops/ventura.webp", thumb: "/demo/backdrops/ventura-thumb.webp" },
  sonoma: { title: "Sonoma", src: "/demo/backdrops/sonoma.webp", thumb: "/demo/backdrops/sonoma-thumb.webp" },
  ipad: { title: "iPad", src: "/demo/backdrops/ipad.webp", thumb: "/demo/backdrops/ipad-thumb.webp" },
  sky: { title: "Sky", src: "/demo/backdrops/sky.webp", thumb: "/demo/backdrops/sky-thumb.webp" },
};

export const WALLPAPER_NAMES = Object.keys(WALLPAPERS) as WallpaperName[];

/** What a stage can show behind its glass: a picture, or a plain ground. */
export type Scene = WallpaperName | "plain";
