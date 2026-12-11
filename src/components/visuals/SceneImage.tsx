import { getImageProps } from "next/image";
import { scenes, type SceneKey } from "@/lib/site";

const TALL = "(max-width: 767px) and (orientation: portrait)";

/** One picture, with an upright crop for phones when the slot has one. */
function Picture({
  src,
  tall,
  alt,
  sizes,
  important,
  className,
  imgClassName,
  focus,
}: {
  src: string;
  tall?: string;
  alt: string;
  sizes: string;
  important: boolean;
  className: string;
  imgClassName: string;
  focus: string;
}) {
  const common = { alt, fill: true, sizes, quality: 75 } as const;
  const { props } = getImageProps({ ...common, src });
  const upright = tall ? getImageProps({ ...common, src: tall, sizes: "100vw" }).props : null;
  return (
    <picture className={className}>
      {upright && <source media={TALL} srcSet={upright.srcSet} sizes="100vw" />}
      {/* Lazy, so only the picture for the current theme and screen loads. */}
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img
        {...props}
        loading="lazy"
        fetchPriority={important ? "high" : undefined}
        className={`object-cover ${imgClassName}`}
        style={{ ...props.style, objectPosition: focus }}
      />
    </picture>
  );
}

/**
 * A full-bleed scene from /public/images. Scenes with a night picture swap
 * to it in dark mode; scenes with a tall picture use it on upright phones.
 * Decorative by default (`alt=""`) because the surrounding text carries the
 * meaning; pass `describe` to expose it.
 */
export default function SceneImage({
  scene,
  className = "",
  imgClassName = "",
  focus = "50% 50%",
  sizes = "100vw",
  priority = false,
  describe = false,
}: {
  scene: SceneKey;
  className?: string;
  imgClassName?: string;
  focus?: string;
  sizes?: string;
  priority?: boolean;
  describe?: boolean;
}) {
  const s = scenes[scene] as { alt: string; src: string; tall?: string; night?: string; nightTall?: string };
  const alt = describe ? s.alt : "";
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <Picture
        src={s.src}
        tall={s.tall}
        alt={alt}
        sizes={sizes}
        important={priority}
        focus={focus}
        className={s.night ? "dark:hidden" : ""}
        imgClassName={imgClassName}
      />
      {s.night && (
        <Picture
          src={s.night}
          tall={s.nightTall}
          alt={alt}
          sizes={sizes}
          important={priority}
          focus={focus}
          className="hidden dark:block"
          imgClassName={imgClassName}
        />
      )}
    </div>
  );
}
