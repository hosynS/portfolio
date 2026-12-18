import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { experiences, projects } from "../../constants";
import { github } from "../../assets";
import { Header } from "../atoms/Header";
import { config } from "../../constants/config";
import { styles } from "../../constants/styles";
import {
  ArcCard,
  ListCard,
  ProjectDetail,
  type TShowcaseItem,
} from "../atoms/ProjectShowcase";

/* Crescent geometry — how far the cards at the edges of the viewport
 * drop, tilt and shrink relative to the one in the middle. */
const ARC_DIP = 56;
const ARC_TILT = 5;
const ARC_SHRINK = 0.05;
const CARD_GAP = 24;

const Experience = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [centeredIndex, setCenteredIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const layoutCenters = useRef<number[]>([]);
  const rafRef = useRef(0);
  const suppressClickRef = useRef(false);
  const centeredRef = useRef(0);
  const edgeRef = useRef({ left: false, right: false });

  const allProjects = useMemo(
    () => [...experiences, ...projects] as TShowcaseItem[],
    []
  );
  const total = allProjects.length;
  const activeProject = activeIndex === null ? null : allProjects[activeIndex];

  // Respect the user's motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Lazy-load VFX: fade the strip in the first time the section is seen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Escape closes the lifted card; lock page scroll while it is open
  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex]);

  /* Cache each card's position inside the scroll content. offsetLeft is
   * a layout value, so it is unaffected by the transforms we apply. */
  const measure = useCallback(() => {
    slotRefs.current.forEach((node, i) => {
      if (node) layoutCenters.current[i] = node.offsetLeft + node.offsetWidth / 2;
    });
  }, []);

  /* Curve every card around the middle of the viewport, refresh the
   * progress bar and the edge state. Runs at most once per frame. */
  const applyArc = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const rect = track.getBoundingClientRect();
    const half = track.clientWidth / 2 || 1;
    const middle = rect.left + half;
    const { scrollLeft } = track;
    const maxScroll = track.scrollWidth - track.clientWidth;

    if (!reduceMotion) {
      for (let i = 0; i < slotRefs.current.length; i++) {
        const node = slotRefs.current[i];
        const layoutCenter = layoutCenters.current[i];
        if (!node || layoutCenter == null) continue;

        const distance = rect.left + layoutCenter - scrollLeft - middle;
        const t = Math.min(Math.abs(distance) / half, 1);
        const y = t * t * ARC_DIP;
        const rotate = Math.sign(distance) * t * ARC_TILT;
        const scale = 1 - t * ARC_SHRINK;
        node.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) rotate(${rotate.toFixed(
          3
        )}deg) scale(${scale.toFixed(3)})`;
      }
    }

    if (progressRef.current) {
      const p = maxScroll > 0 ? scrollLeft / maxScroll : 1;
      progressRef.current.style.transform = `scaleX(${p})`;
    }

    const left = scrollLeft > 1;
    const right = scrollLeft < maxScroll - 1;
    if (left !== edgeRef.current.left) {
      edgeRef.current.left = left;
      setCanScrollLeft(left);
    }
    if (right !== edgeRef.current.right) {
      edgeRef.current.right = right;
      setCanScrollRight(right);
    }

    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < layoutCenters.current.length; i++) {
      const layoutCenter = layoutCenters.current[i];
      if (layoutCenter == null) continue;
      const distance = Math.abs(rect.left + layoutCenter - scrollLeft - middle);
      if (distance < best) {
        best = distance;
        nearest = i;
      }
    }
    if (nearest !== centeredRef.current) {
      centeredRef.current = nearest;
      setCenteredIndex(nearest);
    }
  }, [reduceMotion]);

  const schedule = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      applyArc();
    });
  }, [applyArc]);

  useLayoutEffect(() => {
    measure();
    applyArc();
  }, [measure, applyArc]);

  // Re-run on scroll, resize and any track size change
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const onScroll = () => schedule();
    const onResize = () => {
      measure();
      applyArc();
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const observer = new ResizeObserver(onResize);
    observer.observe(track);

    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [measure, applyArc, schedule]);

  // Translate a vertical wheel into horizontal travel; hand the page back
  // once we reach either end so the section never traps scrolling.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 0) return;
      const atStart = track.scrollLeft <= 0 && e.deltaY < 0;
      const atEnd = track.scrollLeft >= maxScroll - 1 && e.deltaY > 0;
      if (atStart || atEnd) return;
      e.preventDefault();
      e.stopPropagation();
      track.scrollLeft += e.deltaY;
    };

    track.addEventListener("wheel", onWheel, { passive: false });
    return () => track.removeEventListener("wheel", onWheel);
  }, []);

  const scrollByCards = useCallback(
    (direction: number) => {
      const track = trackRef.current;
      if (!track) return;
      const first = slotRefs.current.find((n): n is HTMLDivElement => !!n);
      const step = (first?.offsetWidth ?? 240) + CARD_GAP;
      track.scrollBy({
        left: direction * step * 2,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [reduceMotion]
  );

  // Mouse drag to pan the strip (touch falls back to native pan-x)
  const onTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;

    const startX = e.clientX;
    const startScroll = track.scrollLeft;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      track.scrollLeft = startScroll - dx;
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (moved) suppressClickRef.current = true;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleSelect = (index: number) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setActiveIndex(index);
  };

  const currentIndex = hoveredIndex ?? centeredIndex;
  const counter = String(currentIndex + 1).padStart(2, "0");
  const totalCount = String(total).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative z-0 flex w-full flex-col justify-center overflow-hidden py-16 md:py-24"
    >
      <div className={`mx-auto w-full max-w-7xl ${styles.paddingX}`}>
        <Header useMotion={false} {...config.sections.experience} />

        {config.sections.experience.content && (
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#C7C1BE] sm:text-[16px]">
            {config.sections.experience.content}
          </p>
        )}

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <a
            href="https://github.com/hosynS"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-[#A3A3A3] bg-[#141414] px-4 py-2 text-[14px] text-[#C7C1BE] transition-colors hover:border-[#F1F1F1] hover:text-[#F1F1F1]"
          >
            <img src={github} alt="GitHub" className="h-4 w-4 object-contain" />
            GitHub Profile →
          </a>

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs tracking-wider text-[#A3A3A3]">
              <span className="font-semibold text-[#F1F1F1]">{counter}</span> /{" "}
              {totalCount}
            </span>
            <span className="hidden font-mono text-[11px] uppercase tracking-widest text-[#A3A3A3] md:inline">
              Drag / scroll · Click a card
            </span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#A3A3A3] md:hidden">
              Tap a card
            </span>
          </div>
        </div>
      </div>

      {/* The hand — cards spread along a shallow crescent, scroll to explore */}
      <div
        className={`relative mt-8 w-full transition-opacity duration-700 ease-out ${
          revealed ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Desktop: horizontally scrolling crescent */}
        <div className="relative hidden md:block">
          <div
            ref={trackRef}
            onPointerDown={onTrackPointerDown}
            style={{ position: "relative", touchAction: "pan-x" }}
            className="flex h-[610px] cursor-grab select-none items-start gap-6 overflow-x-auto overflow-y-hidden pl-6 pr-10 pt-9 active:cursor-grabbing sm:pl-16 lg:h-[700px] lg:pl-[max(4rem,calc(50%_-_36rem))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {allProjects.map((project, index) => (
              <ArcCard
                key={project.name}
                item={project}
                index={index}
                hovered={hoveredIndex === index}
                dimmed={activeIndex !== null}
                reduceMotion={reduceMotion}
                onHover={(hovered) => setHoveredIndex(hovered ? index : null)}
                onSelect={() => handleSelect(index)}
                slotRef={(node) => {
                  slotRefs.current[index] = node;
                }}
              />
            ))}
          </div>

          {/* Prev / next */}
          <button
            type="button"
            onClick={() => scrollByCards(-1)}
            disabled={!canScrollLeft}
            aria-label="Scroll projects left"
            className="absolute left-3 top-[46%] z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#6B6866] bg-[#111111]/85 text-[#F1F1F1] backdrop-blur-sm transition-all hover:border-[#F1F1F1] hover:bg-[#111111] disabled:pointer-events-none disabled:opacity-25 lg:left-6"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollByCards(1)}
            disabled={!canScrollRight}
            aria-label="Scroll projects right"
            className="absolute right-3 top-[46%] z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#6B6866] bg-[#111111]/85 text-[#F1F1F1] backdrop-blur-sm transition-all hover:border-[#F1F1F1] hover:bg-[#111111] disabled:pointer-events-none disabled:opacity-25 lg:right-6"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Scroll progress */}
          <div className={`mx-auto mt-7 flex w-full max-w-7xl items-center gap-4 ${styles.paddingX}`}>
            <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-[#F1F1F1]/15">
              <div
                ref={progressRef}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#C7C1BE] to-[#F1F1F1]"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#A3A3A3]">
              Scroll →
            </span>
          </div>
        </div>

        {/* Mobile: stacked list */}
        <div className="flex flex-col gap-3 px-6 md:hidden">
          {allProjects.map((project, index) => (
            <ListCard
              key={project.name}
              item={project}
              index={index}
              revealed={revealed}
              onSelect={() => setActiveIndex(index)}
            />
          ))}
        </div>

        {/* Curtain + lifted card */}
        <ProjectDetail
          item={activeProject}
          onClose={() => setActiveIndex(null)}
        />
      </div>
    </section>
  );
};

export default Experience;
