import Link from "next/link";
import type { ReactNode } from "react";
import type { SceneKey } from "@/lib/site";
import SceneImage from "@/components/visuals/SceneImage";
import Wave from "@/components/visuals/Wave";
import Fireflies from "@/components/visuals/Fireflies";

/** Picture-led header for inner pages (About, the meaning pages), with a breadcrumb trail. */
export default function PictureHeader({
  scene,
  crumbs,
  kicker,
  focus = "50% 40%",
  children,
}: {
  focus?: string;
  scene: SceneKey;
  crumbs: { label: string; href?: string }[];
  kicker: string;
  children: ReactNode;
}) {
  return (
    <header className="relative flex min-h-[70svh] items-end md:min-h-[78svh] overflow-hidden pb-[clamp(70px,11vw,150px)] pt-32 text-white">
      <SceneImage scene={scene} priority focus={focus} imgClassName="ken-burns" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/40" />
      <Fireflies count={12} />
      <div className="container-x relative">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-white/70">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2">
                {c.href ? (
                  <Link href={c.href} className="leaf-link pb-0.5 hover:text-white">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-white">
                    {c.label}
                  </span>
                )}
                {i < crumbs.length - 1 && <span aria-hidden>/</span>}
              </li>
            ))}
          </ol>
        </nav>
        <p className="mt-8 text-[0.68rem] font-medium uppercase tracking-[0.3em] text-white/80">{kicker}</p>
        {children}
      </div>
      <Wave />
    </header>
  );
}
