"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

export type DeviceProfile = {
  webgl: boolean;
  /** "high" = desktop-class GPU budget; "low" = phones, tablets, weak CPUs. */
  quality: "high" | "low";
  reduceMotion: boolean;
};

function detectWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

let cached: DeviceProfile | null = null;

function getProfile(): DeviceProfile {
  if (cached) return cached;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 900;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const low = coarse || small || cores < 4 || mem < 4 || !!saveData;
  cached = {
    webgl: detectWebGL(),
    quality: low ? "low" : "high",
    reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
  return cached;
}

const noopSubscribe = () => () => {};

/** Returns null during SSR / hydration, then the client's capability profile. */
export function useDeviceProfile(): DeviceProfile | null {
  return useSyncExternalStore(noopSubscribe, getProfile, () => null);
}

/** True while the element is near the viewport. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>, rootMargin = "200px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
