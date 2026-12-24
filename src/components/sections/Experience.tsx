import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { gsap } from "../../utils/gsap";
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

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const Experience = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [centeredIndex, setCenteredIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);

  // Virtual continuous scroll state (0 .. total - 1)
  const targetPosRef = useRef(0);
  const currentPosRef = useRef(0);
  const velocityRef = useRef(0);
  const centeredRef = useRef(0);
  const suppressClickRef = useRef(false);
  const stageWidthRef = useRef(1200);

  const allProjects = useMemo(
    () => [...experiences, ...projects] as TShowcaseItem[],
    []
  );
  const total = allProjects.length;
  const maxIndex = Math.max(0, total - 1);
  const activeProject = activeIndex === null ? null : allProjects[activeIndex];
  const centeredProject = allProjects[centeredIndex] ?? allProjects[0];

  // Respect user's reduced-motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Reveal section when scrolled into view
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
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Lock page scroll while detail modal is open
  useEffect(() => {
    if (activeIndex === null) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeIndex]);

  // Track stage width for responsive 3D cylinder radius
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateSize = () => {
      stageWidthRef.current = stage.clientWidth || 1200;
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  /* ---------------------------------------------------------------- *
   * GSAP Ticker: 60/120fps damped 3D cylindrical curve + parallax
   * ---------------------------------------------------------------- */
  useEffect(() => {
    const renderFrame = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime / 16.6667, 2.5);
      const ease = reduceMotion ? 1 : 1 - Math.pow(1 - 0.11, dt);

      const prev = currentPosRef.current;
      const next = prev + (targetPosRef.current - prev) * ease;
      const velocity = reduceMotion ? 0 : (next - prev) * 1.4;

      currentPosRef.current = next;
      velocityRef.current = velocity;

      // Update active index state only when rounded center changes
      const rounded = clamp(Math.round(next), 0, maxIndex);
      if (rounded !== centeredRef.current) {
        centeredRef.current = rounded;
        setCenteredIndex(rounded);
      }

      // Responsive cylinder geometry
      const width = stageWidthRef.current;
      const radius = width >= 1280 ? 1320 : width >= 1024 ? 1140 : 880;
      const angleStep = 0.305; // radians (~17.5 deg per card)

      for (let i = 0; i < total; i++) {
        const slot = slotRefs.current[i];
        if (!slot) continue;

        const offset = i - next;
        const absOffset = Math.abs(offset);

        // Cull far-off cards cleanly
        if (absOffset > 4.2) {
          slot.style.opacity = "0";
          slot.style.pointerEvents = "none";
          slot.style.visibility = "hidden";
          continue;
        }

        slot.style.visibility = "visible";

        if (reduceMotion) {
          const x = offset * (width >= 1024 ? 410 : 340);
          const opacity = clamp(1 - Math.max(0, absOffset - 1.8) * 0.65, 0, 1);
          slot.style.transform = `translate3d(calc(-50% + ${x.toFixed(
            1
          )}px), -50%, 0)`;
          slot.style.opacity = opacity.toFixed(3);
          slot.style.zIndex = String(100 - Math.round(absOffset * 10));
          slot.style.pointerEvents = opacity > 0.15 ? "auto" : "none";
          continue;
        }

        const theta = clamp(offset * angleStep, -1.25, 1.25);
        const x = radius * Math.sin(theta);
        // Concave 3D depth: center panel is hero, flanking panels curve gently inward & back
        const z = -Math.pow(absOffset, 1.25) * 68;
        const rotateY = -theta * (180 / Math.PI) * 0.92;
        const rotateZ = clamp(-velocity * 1.4, -3.5, 3.5);
        const scale = 1 - Math.min(absOffset * 0.065, 0.24);
        const opacity = clamp(1 - Math.max(0, absOffset - 2.3) * 0.65, 0, 1);

        slot.style.transform = `translate3d(calc(-50% + ${x.toFixed(
          2
        )}px), -50%, ${z.toFixed(2)}px) rotateY(${rotateY.toFixed(
          2
        )}deg) rotateZ(${rotateZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        slot.style.opacity = opacity.toFixed(3);
        slot.style.zIndex = String(100 - Math.round(absOffset * 10));
        slot.style.pointerEvents = opacity > 0.15 ? "auto" : "none";

        // Inner full-bleed image parallax
        const img = imgRefs.current[i];
        if (img) {
          const parallaxX = clamp(offset * -20, -40, 40);
          img.style.transform = `translate3d(${parallaxX.toFixed(
            1
          )}px, 0, 0) scale(1.14)`;
        }
      }

      if (progressRef.current) {
        const p = maxIndex > 0 ? clamp(next / maxIndex, 0, 1) : 1;
        progressRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };

    gsap.ticker.add(renderFrame);
    return () => {
      gsap.ticker.remove(renderFrame);
    };
  }, [total, maxIndex, reduceMotion]);

  const goToIndex = useCallback(
    (index: number) => {
      targetPosRef.current = clamp(index, 0, maxIndex);
    },
    [maxIndex]
  );

  const stepBy = useCallback(
    (delta: number) => {
      const next = Math.round(targetPosRef.current) + delta;
      targetPosRef.current = clamp(next, 0, maxIndex);
    },
    [maxIndex]
  );

  // Wheel scrubbing: smoothly glide through panels, hand page scroll back at ends
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e: WheelEvent) => {
      if (activeIndex !== null) return;
      const dominantDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (dominantDelta === 0) return;

      const atStart = targetPosRef.current <= 0.01 && dominantDelta < 0;
      const atEnd = targetPosRef.current >= maxIndex - 0.01 && dominantDelta > 0;
      if (atStart || atEnd) return;

      e.preventDefault();
      e.stopPropagation();

      targetPosRef.current = clamp(
        targetPosRef.current + dominantDelta * 0.0032,
        0,
        maxIndex
      );
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [maxIndex, activeIndex]);

  // Pointer drag + inertia throw on desktop/touch
  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const startX = e.clientX;
    const startTarget = targetPosRef.current;
    let lastX = startX;
    let lastTime = performance.now();
    let dragVelocity = 0;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;

      const now = performance.now();
      const dt = Math.max(now - lastTime, 8);
      dragVelocity = (ev.clientX - lastX) / dt;
      lastX = ev.clientX;
      lastTime = now;

      const sensitivity = stageWidthRef.current >= 1024 ? 0.0032 : 0.004;
      targetPosRef.current = clamp(
        startTarget - dx * sensitivity,
        0,
        maxIndex
      );
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);

      if (moved) {
        suppressClickRef.current = true;
        // Apply gentle inertia throw and snap toward nearest panel
        const inertiaOffset = clamp(-dragVelocity * 0.85, -1.6, 1.6);
        const projected = clamp(
          Math.round(targetPosRef.current + inertiaOffset),
          0,
          maxIndex
        );
        targetPosRef.current = projected;
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    }
  };

  const handleSelect = (index: number) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setActiveIndex(index);
  };

  const handleModalNavigate = useCallback(
    (direction: -1 | 1) => {
      setActiveIndex((prev) => {
        if (prev === null) return null;
        const next = (prev + direction + total) % total;
        targetPosRef.current = next;
        return next;
      });
    },
    [total]
  );

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative z-0 flex w-full flex-col justify-center overflow-hidden py-16 md:py-24"
    >
      {/* Ambient full-screen cinema backdrop from the centered project */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden md:block"
      >
        {centeredProject && (
          <img
            key={centeredProject.name}
            src={centeredProject.image}
            alt=""
            className="h-full w-full scale-110 object-cover opacity-[0.12] blur-3xl transition-opacity duration-700"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F1115] via-[#0F1115]/50 to-[#0F1115]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,#0F1115_80%)]" />
      </div>

      {/* Section Header */}
      <div className={`mx-auto w-full max-w-7xl ${styles.paddingX}`}>
        <Header useMotion={false} {...config.sections.experience} />

        {config.sections.experience.content && (
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#B4BCCB] sm:text-[16px]">
            {config.sections.experience.content}
          </p>
        )}

        <a
          href="https://github.com/hosynS"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#8A94A6]/60 bg-[#1A212C]/80 px-4 py-2 text-[14px] text-[#B4BCCB] backdrop-blur-sm transition-colors hover:border-[#00B1B1] hover:text-[#00B1B1]"
        >
          <img src={github} alt="GitHub" className="h-4 w-4 object-contain" />
          GitHub Profile →
        </a>
      </div>

      {/* Cinematic 3D Curved Carousel Stage */}
      <div
        className={`relative mt-8 w-full transition-opacity duration-700 ease-out ${
          revealed ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Desktop: 3D curved cylindrical stage */}
        <div className="relative hidden md:block">
          <div
            ref={stageRef}
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured projects"
            onPointerDown={onStagePointerDown}
            onKeyDown={handleStageKeyDown}
            style={{
              perspective: "1450px",
              perspectiveOrigin: "50% 50%",
              transformStyle: "preserve-3d",
              touchAction: "pan-y",
            }}
            className="relative h-[500px] w-full cursor-grab select-none overflow-hidden focus:outline-none active:cursor-grabbing lg:h-[580px] xl:h-[600px]"
          >
            {/* Subtle edge fade masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-[120] w-20 bg-gradient-to-r from-[#0F1115] to-transparent lg:w-36"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-[120] w-20 bg-gradient-to-l from-[#0F1115] to-transparent lg:w-36"
            />

            {allProjects.map((project, index) => (
              <ArcCard
                key={project.name}
                item={project}
                index={index}
                isCentered={centeredIndex === index}
                hovered={hoveredIndex === index}
                dimmed={activeIndex !== null}
                reduceMotion={reduceMotion}
                onHover={(hovered) => setHoveredIndex(hovered ? index : null)}
                onSelect={() => handleSelect(index)}
                slotRef={(node) => {
                  slotRefs.current[index] = node;
                }}
                imgRef={(node) => {
                  imgRefs.current[index] = node;
                }}
              />
            ))}
          </div>

          {/* Minimalist Editorial HUD */}
          <div className={`mx-auto mt-4 w-full max-w-7xl ${styles.paddingX}`}>
            <div className="flex items-center justify-between gap-6">
              {/* Left: Index counter & active title */}
              <div className="flex min-w-0 items-center gap-3">
                <span className="font-mono text-[13px] font-medium tracking-[0.18em] text-[#00B1B1] tabular-nums">
                  {String(centeredIndex + 1).padStart(2, "0")}
                  <span className="text-[#8A94A6]">
                    {" "}
                    / {String(total).padStart(2, "0")}
                  </span>
                </span>
                <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />
                <span className="truncate font-sans text-[14px] font-medium text-[#E6EAF2]">
                  {centeredProject?.name}
                </span>
              </div>

              {/* Center: Interactive segment scrubber */}
              <div
                className="hidden items-center gap-1.5 lg:flex"
                role="tablist"
                aria-label="Select project slide"
              >
                {allProjects.map((project, i) => {
                  const isActive = i === centeredIndex;
                  return (
                    <button
                      key={project.name}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Go to ${project.name}`}
                      onClick={() => goToIndex(i)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        isActive
                          ? "w-7 bg-[#00B1B1]"
                          : "w-1.5 bg-white/20 hover:bg-white/45"
                      }`}
                    />
                  );
                })}
              </div>

              {/* Right: Prev / Next controls */}
              <div className="flex items-center gap-2">
                <span className="mr-2 hidden font-mono text-[11px] uppercase tracking-[0.15em] text-[#8A94A6] xl:inline">
                  Drag or scroll
                </span>
                <button
                  type="button"
                  onClick={() => stepBy(-1)}
                  disabled={centeredIndex === 0}
                  aria-label="Previous project"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#151A23]/85 text-[#E6EAF2] backdrop-blur-sm transition-all hover:border-[#00B1B1] hover:text-[#00B1B1] disabled:pointer-events-none disabled:opacity-25"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => stepBy(1)}
                  disabled={centeredIndex === maxIndex}
                  aria-label="Next project"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#151A23]/85 text-[#E6EAF2] backdrop-blur-sm transition-all hover:border-[#00B1B1] hover:text-[#00B1B1] disabled:pointer-events-none disabled:opacity-25"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Sleek progress rail */}
            <div className="relative mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                ref={progressRef}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#00B1B1] via-[#7FA6F5] to-[#00B1B1]"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          </div>
        </div>

        {/* Mobile: editorial list */}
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

        {/* Expanded project modal */}
        <ProjectDetail
          item={activeProject}
          activeIndex={activeIndex}
          totalCount={total}
          onClose={() => setActiveIndex(null)}
          onNavigate={handleModalNavigate}
        />
      </div>
    </section>
  );
};

export default Experience;
