import { useEffect } from "react";

/**
 * Freezes background scrolling while an overlay is open.
 *
 * Pins the body in place rather than setting `overflow: hidden`, which iOS
 * Safari ignores outright and which any nested scroll container can defeat.
 * A fixed body can't scroll at all, so the lock holds everywhere. The scroll
 * offset is captured on lock and restored on release, otherwise pinning the
 * body would snap the page back to the top.
 */
export function useScrollLock(locked) {
  useEffect(() => {
    if (!locked) return;

    const { body } = document;
    const scrollY = window.scrollY;
    // Removing the scrollbar widens the viewport; pad by the same amount so
    // the page underneath doesn't visibly jump sideways.
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      paddingRight: body.style.paddingRight,
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      Object.assign(body.style, previous);
      window.scrollTo(0, scrollY);
    };
  }, [locked]);
}
