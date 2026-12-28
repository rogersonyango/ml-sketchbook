import { useEffect, type RefObject } from "react";

// Lets a swipe over a figure scroll the page, unless it starts on something marked data-handle.
// React's own touch listeners are passive, so they can't stop the scroll.
export function useTouchHandles(svgRef: RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onTouchStart = (e: TouchEvent) => {
      if ((e.target as Element).closest("[data-handle]")) e.preventDefault();
    };
    svg.addEventListener("touchstart", onTouchStart, { passive: false });
    return () => svg.removeEventListener("touchstart", onTouchStart);
  }, [svgRef]);
}
