"use client";

import dynamic from "next/dynamic";
import { useRef, type ReactNode } from "react";
import { useDeviceProfile, useInView } from "@/lib/useDeviceProfile";
import { useTheme } from "@/lib/useTheme";
import type { AirVariant } from "./AirScene";

// Heavy 3D code is split into its own chunk and never server-rendered.
const AirScene = dynamic(() => import("./AirScene"), { ssr: false });

/**
 * Mounts the air-spirit scene only when the browser supports WebGL and the
 * element is near the viewport. A static CSS fallback is always rendered
 * underneath, so there is no layout shift and nothing is lost without WebGL.
 *
 * Secondary scenes stay as static art on low-power devices to protect
 * battery and frame rate; the hero (or a `priority` scene) gets a lighter build.
 */
export default function Scene3D({
  kind,
  fallback,
  className = "",
  priority = false,
}: {
  kind: AirVariant;
  fallback: ReactNode;
  className?: string;
  priority?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const profile = useDeviceProfile();
  const near = useInView(ref, "300px");
  const theme = useTheme();

  const allow3D = !!profile && profile.webgl && (kind === "hero" || priority || profile.quality === "high");

  return (
    <div ref={ref} aria-hidden className={`relative ${className}`}>
      <div
        className={`absolute inset-0 transition-opacity delay-700 duration-[1600ms] ${allow3D ? "opacity-0" : "opacity-100"}`}
      >
        {fallback}
      </div>
      {allow3D && (kind === "hero" || near) && (
        <div className="absolute inset-0 animate-[fadeIn_1.6s_ease_forwards] opacity-0">
          <AirScene
            variant={kind}
            quality={profile.quality}
            active={near}
            reduceMotion={profile.reduceMotion}
            theme={theme}
          />
        </div>
      )}
    </div>
  );
}
