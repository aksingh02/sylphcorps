import type { Theme } from "@/lib/useTheme";

/**
 * Air palettes for the 3D scenes.
 * Light: teal, sky and mint currents drawn over morning mist (no bloom).
 * Dark: the same currents glowing on a night sky, with additive light and bloom.
 */
export type ScenePalette = {
  bloom: boolean;
  additive: boolean;
  streams: [string, string, string];
  core: string;
  rim: string;
  coreAlpha: number;
  halo: string;
  haloOpacity: number;
  ribbon: string;
  ribbonOpacity: number;
  particleOpacity: number;
  size: number;
};

export const palettes: Record<Theme, ScenePalette> = {
  light: {
    bloom: false,
    additive: false,
    streams: ["#0f8f80", "#2f86c4", "#3fae74"],
    core: "#ffffff",
    rim: "#12a08f",
    coreAlpha: 0.7,
    halo: "#7fd6c8",
    haloOpacity: 0.55,
    ribbon: "#2f86c4",
    ribbonOpacity: 0.32,
    particleOpacity: 0.8,
    size: 3.2,
  },
  dark: {
    bloom: true,
    additive: true,
    streams: ["#5de3c9", "#7cc8f2", "#a3efb6"],
    core: "#eafffb",
    rim: "#5de3c9",
    coreAlpha: 0.25,
    halo: "#5de3c9",
    haloOpacity: 0.55,
    ribbon: "#7cc8f2",
    ribbonOpacity: 0.4,
    particleOpacity: 0.95,
    size: 3.6,
  },
};
