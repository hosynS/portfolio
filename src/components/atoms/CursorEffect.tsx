import { useEffect, useRef, useState } from "react";

/**
 * Subtle ambient radial spotlight that follows the native OS cursor
 * without hiding it or introducing pointer lag.
 */
const CursorEffect = () => {
  const auraRef = useRef<HTMLDivElement>(null);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) {
      setIsTouch(true);
      return;
    }

    let mouseX = -300;
    let mouseY = -300;
    let currentX = -300;
    let currentY = -300;
    let isVisible = false;
    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      isVisible = true;
    };

    const handleMouseLeave = () => {
      isVisible = false;
    };

    const animate = () => {
      currentX += (mouseX - currentX) * 0.14;
      currentY += (mouseY - currentY) * 0.14;

      if (auraRef.current) {
        auraRef.current.style.opacity = isVisible ? "1" : "0";
        auraRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  if (isTouch) return null;

  return (
    <div
      ref={auraRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "360px",
        height: "360px",
        marginLeft: "-180px",
        marginTop: "-180px",
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(241, 241, 241, 0.06) 0%, rgba(199, 193, 190, 0.03) 40%, transparent 70%)",
        pointerEvents: "none",
        zIndex: 30,
        opacity: 0,
        transition: "opacity 250ms ease",
      }}
    />
  );
};

export default CursorEffect;
