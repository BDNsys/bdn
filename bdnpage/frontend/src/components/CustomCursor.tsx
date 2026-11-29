import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, summary, [role="button"], [data-cursor="hover"]';
const TEXT_SELECTOR = "input, textarea, select";

/**
 * iOS-style circular pointer. Follows the mouse with a soft trailing ring and
 * grows over interactive elements. Disabled on touch devices and in the admin.
 */
export function CustomCursor() {
  const { pathname } = useLocation();
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const disabled = pathname.startsWith("/dashboard");

  useEffect(() => {
    if (disabled) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let frame = 0;
    let visible = false;

    const show = () => {
      if (visible) return;
      visible = true;
      ring.style.opacity = "1";
      dot.style.opacity = "1";
    };

    const hide = () => {
      visible = false;
      ring.style.opacity = "0";
      dot.style.opacity = "0";
    };

    const onMove = (event: MouseEvent) => {
      mouseX = event.clientX;
      mouseY = event.clientY;

      if (!visible) {
        ringX = mouseX;
        ringY = mouseY;
        show();
      }

      const target = event.target as Element | null;
      const overText = Boolean(target?.closest(TEXT_SELECTOR));
      const overInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));

      ring.classList.toggle("is-hovering", overInteractive && !overText);
      ring.classList.toggle("is-hidden", overText);
      dot.classList.toggle("is-hidden", overText);
    };

    const onDown = () => ring.classList.add("is-pressed");
    const onUp = () => ring.classList.remove("is-pressed");

    const tick = () => {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;

      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

      frame = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", hide);
    document.addEventListener("mouseenter", show);
    frame = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", hide);
      document.removeEventListener("mouseenter", show);
      window.cancelAnimationFrame(frame);
      root.classList.remove("has-custom-cursor");
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div className="custom-cursor" aria-hidden="true">
      <div className="custom-cursor__ring" ref={ringRef} />
      <div className="custom-cursor__dot" ref={dotRef} />
    </div>
  );
}
