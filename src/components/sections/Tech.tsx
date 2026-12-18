import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionWrapper } from "../../hoc";
import { technologies } from "../../constants";
import { config } from "../../constants/config";
import { Header } from "../atoms/Header";
import { DESKTOP_MOTION_QUERY, gsap } from "../../utils/gsap";
import type { TTechnology } from "../../types";

interface SpiderPath {
  name: string;
  d: string;
  endX: number;
  endY: number;
}

const leftTechs = technologies.slice(0, 6);
const rightTechs = technologies.slice(6);

const Tech = () => {
  const [activeTech, setActiveTech] = useState<TTechnology | null>(null);
  const [paths, setPaths] = useState<SpiderPath[]>([]);
  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });

  const arenaRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const anchorRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const getOffsetRelativeTo = (el: HTMLElement, ancestor: HTMLElement) => {
    let x = 0;
    let y = 0;
    let curr: HTMLElement | null = el;
    while (curr && curr !== ancestor) {
      x += curr.offsetLeft;
      y += curr.offsetTop;
      curr = curr.offsetParent as HTMLElement | null;
    }
    return { x, y, width: el.offsetWidth, height: el.offsetHeight };
  };

  const computePaths = useCallback(() => {
    const arena = arenaRef.current;
    const hub = hubRef.current;
    if (!arena || !hub) return;

    const width = arena.clientWidth;
    const height = arena.clientHeight;
    if (width === 0 || height === 0) return;

    const hubBox = getOffsetRelativeTo(hub, arena);
    const hubCenterX = hubBox.x + hubBox.width / 2;
    const hubCenterY = hubBox.y + hubBox.height / 2;
    const hubRadius = hubBox.width / 2;

    const nextPaths: SpiderPath[] = [];

    technologies.forEach((tech) => {
      const anchor = anchorRefs.current[tech.name];
      if (!anchor) return;

      const anchorBox = getOffsetRelativeTo(anchor, arena);
      const endX = anchorBox.x + anchorBox.width / 2;
      const endY = anchorBox.y + anchorBox.height / 2;

      const isRight = endX >= hubCenterX;
      const startX = isRight ? hubCenterX + hubRadius : hubCenterX - hubRadius;
      const startY = hubCenterY + (endY - hubCenterY) * 0.12;

      const dx = endX - startX;
      const c1x = startX + dx * 0.48;
      const c1y = startY;
      const c2x = startX + dx * 0.52;
      const c2y = endY;

      nextPaths.push({
        name: tech.name,
        d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`,
        endX,
        endY,
      });
    });

    setSvgSize({ width, height });
    setPaths(nextPaths);
  }, []);

  useLayoutEffect(() => {
    computePaths();
    const arena = arenaRef.current;
    if (!arena) return;

    const observer = new ResizeObserver(() => {
      computePaths();
    });
    observer.observe(arena);
    window.addEventListener("resize", computePaths);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", computePaths);
    };
  }, [computePaths]);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(DESKTOP_MOTION_QUERY, () => {
      if (!arenaRef.current) return;

      gsap.fromTo(
        arenaRef.current,
        { scale: 0.94, opacity: 0.35 },
        {
          scale: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: arenaRef.current,
            start: "top 85%",
            end: "top 30%",
            scrub: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  const renderSkillCard = (tech: TTechnology, side: "left" | "right", index: number) => {
    const isActive = activeTech?.name === tech.name;
    const isDimmed = activeTech !== null && !isActive;

    return (
      <motion.button
        key={tech.name}
        type="button"
        onMouseEnter={() => setActiveTech(tech)}
        onMouseLeave={() => setActiveTech(null)}
        onFocus={() => setActiveTech(tech)}
        onBlur={() => setActiveTech(null)}
        initial={{ opacity: 0, x: side === "left" ? -16 : 16 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.35, delay: index * 0.04, ease: "easeOut" }}
        aria-label={tech.name}
        className={`group relative flex w-full max-w-[220px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left backdrop-blur-md transition-all duration-200 ${
          side === "left" ? "flex-row-reverse justify-between" : "flex-row justify-start"
        } ${
          isActive
            ? "border-[#DFC5FE] bg-[#1A212C] shadow-[0_0_24px_rgba(223,197,254,0.22)]"
            : isDimmed
              ? "border-[#8A94A6]/25 bg-[#151A23]/70 opacity-60"
              : "border-[#8A94A6]/40 bg-[#151A23]/90 shadow-[0_6px_20px_rgba(0,0,0,0.35)] hover:border-[#B4BCCB]"
        }`}
      >
        {/* Connector dot where the spider line attaches */}
        <span
          ref={(el) => {
            anchorRefs.current[tech.name] = el;
          }}
          aria-hidden="true"
          className={`absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border transition-colors duration-200 ${
            side === "left" ? "-right-[6px]" : "-left-[6px]"
          } ${
            isActive
              ? "border-[#DFC5FE] bg-[#DFC5FE] shadow-[0_0_8px_#DFC5FE]"
              : "border-[#8A94A6]/70 bg-[#141922] group-hover:border-[#E6EAF2]"
          }`}
        />

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border p-1.5 transition-colors duration-200 ${
            isActive
              ? "border-[#DFC5FE]/50 bg-[#141922]"
              : "border-white/10 bg-[#141922]/90"
          }`}
        >
          <img
            src={tech.icon}
            alt={tech.name}
            className="h-full w-full object-contain"
          />
        </div>

        <span
          className={`truncate font-mono text-[13px] font-medium tracking-wide transition-colors duration-200 ${
            isActive ? "text-[#DFC5FE]" : "text-[#E6EAF2]"
          }`}
        >
          {tech.name}
        </span>
      </motion.button>
    );
  };

  return (
    <>
      <Header useMotion={true} {...config.sections.techStack} />

      {/* Desktop / Tablet: Bilateral Spider-Line Skill Network */}
      <div
        ref={arenaRef}
        className="relative mx-auto mt-12 hidden w-full max-w-5xl items-center justify-between gap-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:gap-12"
      >
        {/* Subtle radial ambience */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(230,234,242,0.06)_0%,rgba(176,141,232,0.04)_45%,transparent_72%)] blur-xl"
        />

        {/* SVG Spider-Line Layer */}
        {svgSize.width > 0 && (
          <svg
            aria-hidden="true"
            width={svgSize.width}
            height={svgSize.height}
            viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
            className="pointer-events-none absolute inset-0 z-0 overflow-visible"
          >
            <defs>
              <filter id="spider-line-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {paths.map((path, idx) => {
              const isActive = activeTech?.name === path.name;
              const hasSelection = activeTech !== null;

              return (
                <motion.path
                  key={path.name}
                  d={path.d}
                  fill="none"
                  stroke={isActive ? "#DFC5FE" : "#8A94A6"}
                  strokeWidth={isActive ? 2 : 1.25}
                  strokeLinecap="round"
                  filter={isActive ? "url(#spider-line-glow)" : undefined}
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{
                    pathLength: 1,
                    opacity: isActive ? 0.95 : hasSelection ? 0.2 : 0.45,
                  }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    pathLength: { duration: 0.6, delay: idx * 0.03, ease: "easeOut" },
                    opacity: { duration: 0.2 },
                  }}
                />
              );
            })}
          </svg>
        )}

        {/* Left Column */}
        <div className="relative z-10 flex flex-col items-end gap-3.5">
          {leftTechs.map((tech, idx) => renderSkillCard(tech, "left", idx))}
        </div>

        {/* Center Core Hub */}
        <div className="relative z-20 flex items-center justify-center px-2 lg:px-6">
          <div
            ref={hubRef}
            className="relative flex h-32 w-32 flex-col items-center justify-center rounded-full border border-[#B4BCCB]/60 bg-[#151A23]/95 p-4 text-center shadow-[0_0_40px_rgba(0,0,0,0.65)] backdrop-blur-xl lg:h-36 lg:w-36"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 animate-pulse rounded-full border border-[#8A94A6]/40"
            />
            <AnimatePresence mode="wait">
              {activeTech ? (
                <motion.div
                  key={activeTech.name}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col items-center gap-2"
                >
                  <img
                    src={activeTech.icon}
                    alt={activeTech.name}
                    className="h-11 w-11 object-contain lg:h-12 lg:w-12"
                  />
                  <span className="font-mono text-xs font-semibold tracking-wide text-[#E6EAF2]">
                    {activeTech.name}
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key="core-default"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col items-center gap-1"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A94A6]">
                    Core Stack
                  </span>
                  <span className="font-mono text-[10px] text-[#8A94A6]/70">
                    {technologies.length} Skills
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column */}
        <div className="relative z-10 flex flex-col items-start gap-3.5">
          {rightTechs.map((tech, idx) => renderSkillCard(tech, "right", idx))}
        </div>
      </div>

      {/* Mobile: Clean Uniform Grid */}
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:hidden">
        {technologies.map((technology, index) => (
          <motion.div
            key={technology.name}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, delay: index * 0.03 }}
            className="flex items-center gap-3 rounded-xl border border-[#8A94A6]/40 bg-[#151A23]/90 px-3 py-2.5"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#141922] p-1.5">
              <img
                src={technology.icon}
                alt={technology.name}
                className="h-full w-full object-contain"
              />
            </div>
            <p className="truncate font-mono text-xs font-medium text-[#E6EAF2]">
              {technology.name}
            </p>
          </motion.div>
        ))}
      </div>
    </>
  );
};

export default SectionWrapper(Tech, "tech-skills");
