/**
 * Window-level pointer + scroll state shared by all 3D scenes, so canvases
 * can sit behind content (pointer-events: none) and still react.
 */
export const pointer = { x: 0, y: 0 };

let bound = false;
export function bindPointer() {
  if (bound || typeof window === "undefined") return;
  bound = true;
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true },
  );
}
