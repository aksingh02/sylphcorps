"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { bindPointer, pointer } from "./pointer";
import { palettes, type ScenePalette } from "./palette";
import type { Theme } from "@/lib/useTheme";

/**
 * The air spirit: a softly glowing core, comet-like wind streams swirling
 * around it on tilted orbits, translucent air-current ribbons and motes of
 * light rising through the scene. It leans toward the pointer and, in the
 * hero, the currents widen as the page scrolls away.
 *
 * - "hero": full-bleed, centred behind the headline.
 * - "calm": a smaller, centred spirit that fills its own frame (the Approach wheel).
 */
export type AirVariant = "hero" | "calm";

/* ─────────────── deterministic random, so every load looks the same ─────────────── */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const streamVert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPR;
  uniform float uSpread;
  attribute vec4 aStream; // radius, angular speed, tilt x, tilt z
  attribute vec4 aP;      // phase, radial jitter, height jitter, tail (0 head → 1 tail)
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
  mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }

  void main() {
    float R = aStream.x * (1.0 + uSpread * 0.45) + aP.y;
    float a = aP.x + uTime * aStream.y;
    float wob = sin(a * 2.0 + aStream.x * 3.0 + uTime * 0.6) * 0.12;
    vec3 p = vec3(cos(a) * (R + wob), aP.z + sin(a * 3.0 + uTime * 0.4) * 0.07 * R, sin(a) * (R + wob));
    p = rotZ(aStream.w) * rotX(aStream.z) * p;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float head = 1.0 - aP.w;
    gl_PointSize = uSize * uPR * (0.35 + 0.85 * head) * (7.0 / -mv.z);
    vColor = aColor;
    vAlpha = pow(head, 1.4);
  }
`;

const moteVert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPR;
  attribute vec4 aM; // x, start y, z, rise speed
  attribute float aS;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float y = mod(aM.y + uTime * aM.w + 3.0, 6.0) - 3.0;
    vec3 p = vec3(aM.x + sin(uTime * 0.35 + aM.y * 2.0) * 0.25, y, aM.z + cos(uTime * 0.3 + aM.x) * 0.2);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPR * aS * (7.0 / -mv.z);
    vColor = aColor;
    vAlpha = smoothstep(-3.0, -2.0, y) * (1.0 - smoothstep(1.8, 3.0, y));
  }
`;

const dotFrag = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

const coreVert = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const coreFrag = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uRim;
  uniform float uCoreAlpha;
  uniform float uTime;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.0);
    float swirl = 0.5 + 0.5 * sin(vN.y * 6.0 + vN.x * 4.0 + uTime * 0.8);
    vec3 c = mix(uCore, uRim, clamp(f + swirl * 0.15, 0.0, 1.0));
    gl_FragColor = vec4(c, mix(uCoreAlpha, 1.0, f));
    #include <colorspace_fragment>
  }
`;

function haloTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.35)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Spirit({
  variant,
  quality,
  animate,
  pal,
}: {
  variant: AirVariant;
  quality: "high" | "low";
  animate: boolean;
  pal: ScenePalette;
}) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const ribbons = useRef<THREE.Group>(null);
  const { viewport, gl } = useThree();
  const blending = pal.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
  const high = quality === "high";

  /* Wind streams */
  const streams = useMemo(() => {
    const rand = rng(7);
    const nStreams = variant === "hero" ? 8 : 6;
    const perStream = Math.round(((high ? 9000 : 3600) / nStreams) * (variant === "hero" ? 1 : 0.7));
    const count = perStream * nStreams;
    const aStream = new Float32Array(count * 4);
    const aP = new Float32Array(count * 4);
    const aColor = new Float32Array(count * 3);
    const cols = pal.streams.map((h) => new THREE.Color(h));
    const white = new THREE.Color("#ffffff");
    let k = 0;
    for (let s = 0; s < nStreams; s++) {
      const R = 1.2 + s * 0.26 + rand() * 0.12;
      const dir = s % 2 ? -1 : 1;
      const speed = dir * (0.22 + rand() * 0.18);
      const tx = (rand() - 0.5) * 1.6 + (s % 3) * 0.3;
      const tz = (rand() - 0.5) * 1.2;
      const offset = rand() * Math.PI * 2;
      const arc = Math.PI * (1.1 + rand() * 0.8);
      // Two comets per stream, on opposite sides.
      for (let i = 0; i < perStream; i++, k++) {
        const tail = Math.pow(rand(), 1.7);
        const half = i % 2 ? Math.PI : 0;
        aStream.set([R, speed, tx, tz], k * 4);
        aP.set(
          [offset + half - dir * tail * arc, (rand() - 0.5) * 0.16 * (1 + tail), (rand() - 0.5) * 0.12 * (1 + tail), tail],
          k * 4,
        );
        const c = cols[s % 3].clone().lerp(white, rand() * 0.25 * (pal.additive ? 1 : 0.3));
        aColor.set([c.r, c.g, c.b], k * 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geo.setAttribute("aStream", new THREE.BufferAttribute(aStream, 4));
    geo.setAttribute("aP", new THREE.BufferAttribute(aP, 4));
    geo.setAttribute("aColor", new THREE.BufferAttribute(aColor, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
    const mat = new THREE.ShaderMaterial({
      vertexShader: streamVert,
      fragmentShader: dotFrag,
      transparent: true,
      depthWrite: false,
      blending,
      uniforms: {
        uTime: { value: 4 },
        uSize: { value: pal.size },
        uPR: { value: Math.min(gl.getPixelRatio(), 2) },
        uSpread: { value: 0 },
        uOpacity: { value: pal.particleOpacity },
      },
    });
    return { geo, mat };
  }, [variant, high, pal, blending, gl]);

  /* Rising motes */
  const motes = useMemo(() => {
    const rand = rng(21);
    const count = Math.round((high ? 700 : 260) * (variant === "hero" ? 1 : 0.6));
    const aM = new Float32Array(count * 4);
    const aS = new Float32Array(count);
    const aColor = new Float32Array(count * 3);
    const cols = pal.streams.map((h) => new THREE.Color(h));
    for (let i = 0; i < count; i++) {
      aM.set([(rand() - 0.5) * 9, rand() * 6 - 3, (rand() - 0.5) * 5, 0.08 + rand() * 0.18], i * 4);
      aS[i] = 0.6 + rand() * 1.4;
      const c = cols[i % 3];
      aColor.set([c.r, c.g, c.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geo.setAttribute("aM", new THREE.BufferAttribute(aM, 4));
    geo.setAttribute("aS", new THREE.BufferAttribute(aS, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(aColor, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
    const mat = new THREE.ShaderMaterial({
      vertexShader: moteVert,
      fragmentShader: dotFrag,
      transparent: true,
      depthWrite: false,
      blending,
      uniforms: {
        uTime: { value: 4 },
        uSize: { value: pal.size * 1.1 },
        uPR: { value: Math.min(gl.getPixelRatio(), 2) },
        uOpacity: { value: pal.particleOpacity * 0.75 },
      },
    });
    return { geo, mat };
  }, [variant, high, pal, blending, gl]);

  /* Air-current ribbons */
  const ribbonGeos = useMemo(() => {
    const rand = rng(3);
    return Array.from({ length: variant === "hero" ? 4 : 3 }, (_, r) => {
      const R = 1.5 + r * 0.45;
      const pts = Array.from({ length: 64 }, (_, i) => {
        const a = (i / 64) * Math.PI * 2;
        const rr = R + Math.sin(a * 3 + r) * 0.18;
        return new THREE.Vector3(Math.cos(a) * rr, Math.sin(a * 2 + r * 1.3) * 0.22, Math.sin(a) * rr);
      });
      const curve = new THREE.CatmullRomCurve3(pts, true);
      return {
        geo: new THREE.TubeGeometry(curve, 320, 0.006 + rand() * 0.004, 6, true),
        rot: [(rand() - 0.5) * 1.4, rand() * Math.PI, (rand() - 0.5) * 0.9] as [number, number, number],
        speed: (r % 2 ? -1 : 1) * (0.05 + rand() * 0.05),
      };
    });
  }, [variant]);

  const coreMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: coreVert,
        fragmentShader: coreFrag,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uCore: { value: new THREE.Color(pal.core) },
          uRim: { value: new THREE.Color(pal.rim) },
          uCoreAlpha: { value: pal.coreAlpha },
          uTime: { value: 0 },
        },
      }),
    [pal],
  );
  const halo = useMemo(() => haloTexture(), []);

  useEffect(
    () => () => {
      streams.geo.dispose();
      streams.mat.dispose();
      motes.geo.dispose();
      motes.mat.dispose();
      ribbonGeos.forEach((r) => r.geo.dispose());
      coreMat.dispose();
    },
    [streams, motes, ribbonGeos, coreMat],
  );
  useEffect(() => () => halo.dispose(), [halo]);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const t = animate ? d : 0;
    streams.mat.uniforms.uTime.value += t;
    motes.mat.uniforms.uTime.value += t;
    coreMat.uniforms.uTime.value += t;

    // Scroll progress through the section that holds this canvas.
    const section = gl.domElement.closest("section");
    let p = 0;
    if (section) {
      const r = section.getBoundingClientRect();
      p = THREE.MathUtils.clamp(-r.top / Math.max(r.height, 1), 0, 1);
    }
    const spread = streams.mat.uniforms.uSpread;
    spread.value = THREE.MathUtils.damp(spread.value, variant === "hero" ? p : 0, 4, d);

    const g = group.current;
    if (g) {
      if (animate) {
        g.rotation.y += d * 0.06;
        g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.18 - pointer.y * 0.25, 2.5, d);
        g.rotation.z = THREE.MathUtils.damp(g.rotation.z, -pointer.x * 0.15, 2.5, d);
      }
      const baseScale =
        variant === "hero"
          ? THREE.MathUtils.clamp(viewport.width / 8.2, 0.52, 1.05)
          : THREE.MathUtils.clamp(Math.min(viewport.width, viewport.height) / 7.5, 0.36, 0.7);
      g.scale.setScalar(baseScale);
      const x = 0;
      const y = variant === "hero" ? p * 0.6 : 0;
      g.position.x = THREE.MathUtils.damp(g.position.x, x, 4, d);
      g.position.y = THREE.MathUtils.damp(g.position.y, y, 4, d);
    }
    if (core.current && animate) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 1.05) * 0.06;
      core.current.scale.setScalar(s);
    }
    if (ribbons.current && animate) {
      ribbons.current.children.forEach((m, i) => {
        m.rotation.y += d * ribbonGeos[i].speed;
      });
    }
  });

  return (
    <group ref={group}>
      <group ref={core}>
        <sprite scale={[3.4, 3.4, 1]}>
          <spriteMaterial
            map={halo}
            color={pal.halo}
            transparent
            opacity={pal.haloOpacity}
            depthWrite={false}
            blending={blending}
          />
        </sprite>
        <mesh material={coreMat}>
          <sphereGeometry args={[0.62, 64, 64]} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.24, 32, 32]} />
          <meshBasicMaterial color={pal.core} toneMapped={false} transparent opacity={pal.additive ? 1 : 0.9} />
        </mesh>
      </group>
      <group ref={ribbons}>
        {ribbonGeos.map((r, i) => (
          <mesh key={i} geometry={r.geo} rotation={r.rot}>
            <meshBasicMaterial
              color={pal.ribbon}
              transparent
              opacity={pal.ribbonOpacity}
              depthWrite={false}
              blending={blending}
            />
          </mesh>
        ))}
      </group>
      <points geometry={streams.geo} material={streams.mat} />
      <points geometry={motes.geo} material={motes.mat} />
    </group>
  );
}

export default function AirScene({
  variant,
  active,
  reduceMotion,
  quality,
  theme,
}: {
  variant: AirVariant;
  active: boolean;
  reduceMotion: boolean;
  quality: "high" | "low";
  theme: Theme;
}) {
  useEffect(bindPointer, []);
  const pal = palettes[theme];
  return (
    <Canvas
      dpr={quality === "high" ? [1, 1.5] : 1}
      camera={{ position: [0, 0, 7], fov: 38 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      frameloop={!active ? "never" : reduceMotion ? "demand" : "always"}
      style={{ pointerEvents: "none" }}
    >
      <Suspense fallback={null}>
        <Spirit key={theme} variant={variant} quality={quality} animate={!reduceMotion} pal={pal} />
        {quality === "high" && pal.bloom && (
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.25} luminanceSmoothing={0.4} radius={0.7} />
          </EffectComposer>
        )}
      </Suspense>
    </Canvas>
  );
}
