import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionWrapper } from "../../hoc";
import { technologies } from "../../constants";
import { config } from "../../constants/config";
import { Header } from "../atoms/Header";
import { DESKTOP_MOTION_QUERY, gsap } from "../../utils/gsap";
import type { TTechnology } from "../../types";

const VIEWBOX_W = 860;
const VIEWBOX_H = 660;
const CX = VIEWBOX_W / 2;
const CY = VIEWBOX_H / 2;
const WEB_RING_SCALES = [0.42, 0.72];

interface SpiderNode {
  tech: TTechnology;
  x: number;
  y: number;
  index: number;
}

const Tech = () => {
  const [activeTech, setActiveTech] = useState<TTechnology | null>(null);
  const arenaRef = useRef<HTMLDivElement>(null);

  const nodes = useMemo<SpiderNode[]>(() => {
    const total = technologies.length;
    return technologies.map((tech, index) => {
      const angle = -Math.PI / 2 + (2 * Math.PI * index) / total;
      const isOuter = index % 2 === 0;
      const rx = isOuter ? 345 : 215;
      const ry = isOuter ? 255 : 175;

      return {
        tech,
        x: CX + Math.cos(angle) * rx,
        y: CY + Math.sin(angle) * ry,
        index,
      };
    });
  }, []);

  const webRings = useMemo(() => {
    return WEB_RING_SCALES.map((scale) =>
      nodes
        .map((node) => {
          const px = CX + (node.x - CX) * scale;
          const py = CY + (node.y - CY) * scale;
          return `${px.toFixed(1)},${py.toFixed(1)}`;
        })
        .join(" ")
    );
  }, [nodes]);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(DESKTOP_MOTION_QUERY, () => {
      if (!arenaRef.current) return;

      gsap.fromTo(
        arenaRef.current,
        { scale: 0.92, opacity: 0.35 },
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

  return (
    <>
      <Header useMotion={true} {...config.sections.techStack} />

      {/* Desktop / Tablet: Radial Spider-Web Skill Network */}
      <div
        ref={arenaRef}
        className="relative mx-auto mt-10 hidden aspect-[860/660] w-full max-w-[860px] items-center justify-center md:flex"
      >
        {/* Subtle radial ambience */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle_at_center,rgba(230,234,242,0.06)_0%,rgba(0, 177, 177,0.03)_45%,transparent_72%)] blur-xl"
        />

        {/* Spider web rings & radial spoke lines */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
        >
          <defs>
            <filter
              id="spider-glow"
              filterUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={VIEWBOX_W}
              height={VIEWBOX_H}
            >
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Concentric spider-web polygons */}
          {webRings.map((points, ringIdx) => (
            <polygon
              key={ringIdx}
              points={points}
              fill="none"
              stroke="#8A94A6"
              strokeWidth={1}
              strokeDasharray={ringIdx === 0 ? "3 5" : undefined}
              opacity={ringIdx === 0 ? 0.16 : 0.22}
            />
          ))}

          {/* Radial spider lines from center hub to each skill */}
          {nodes.map((node) => {
            const isActive = activeTech?.name === node.tech.name;
            const hasSelection = activeTech !== null;

            return (
              <g key={node.tech.name}>
                <motion.line
                  x1={CX}
                  y1={CY}
                  x2={node.x}
                  y2={node.y}
                  stroke={isActive ? "#00B1B1" : "#8A94A6"}
                  strokeWidth={isActive ? 2 : 1.25}
                  filter={isActive ? "url(#spider-glow)" : undefined}
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{
                    pathLength: 1,
                    opacity: isActive ? 0.95 : hasSelection ? 0.22 : 0.45,
                  }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    pathLength: {
                      duration: 0.65,
                      delay: node.index * 0.04,
                      ease: "easeOut",
                    },
                    opacity: { duration: 0.2 },
                  }}
                />
                {/* Node anchor dot at the outer web intersection */}
                <circle
                  cx={CX + (node.x - CX) * 0.72}
                  cy={CY + (node.y - CY) * 0.72}
                  r={isActive ? 3 : 2}
                  fill={isActive ? "#00B1B1" : "#8A94A6"}
                  opacity={isActive ? 0.95 : hasSelection ? 0.25 : 0.45}
                />
              </g>
            );
          })}
        </svg>

        {/* Center Core Hub */}
        <div className="relative z-20 flex h-32 w-32 flex-col items-center justify-center rounded-full border border-[#B4BCCB]/60 bg-[#151A23] p-4 text-center shadow-[0_0_40px_rgba(0,0,0,0.65)] lg:h-36 lg:w-36">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 animate-pulse rounded-full border border-[#8A94A6]/50"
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
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Skill nodes centered directly on each spider line endpoint */}
        {nodes.map((node) => {
          const isActive = activeTech?.name === node.tech.name;

          return (
            <div
              key={node.tech.name}
              className="absolute z-10"
              style={{
                left: `${(node.x / VIEWBOX_W) * 100}%`,
                top: `${(node.y / VIEWBOX_H) * 100}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.75 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: 0.2 + node.index * 0.04,
                  ease: "easeOut",
                }}
                className="relative flex flex-col items-center"
              >
                <motion.button
                  type="button"
                  onMouseEnter={() => setActiveTech(node.tech)}
                  onMouseLeave={() => setActiveTech(null)}
                  onFocus={() => setActiveTech(node.tech)}
                  onBlur={() => setActiveTech(null)}
                  whileHover={{ scale: 1.14 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 360, damping: 22 }}
                  aria-label={node.tech.name}
                  className={`group relative flex h-14 w-14 items-center justify-center rounded-full border transition-all duration-200 lg:h-16 lg:w-16 ${
                    isActive
                      ? "border-[#00B1B1] bg-[#141922] shadow-[0_0_24px_rgba(0, 177, 177,0.32)]"
                      : "border-[#8A94A6]/60 bg-[#161C26] shadow-[0_8px_24px_rgba(0,0,0,0.5)] hover:border-[#E6EAF2]"
                  }`}
                >
                  <img
                    src={node.tech.icon}
                    alt={node.tech.name}
                    className="h-8 w-8 object-contain lg:h-9 lg:w-9"
                  />

                  <span
                    className={`pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-all duration-200 ${
                      isActive
                        ? "border-[#00B1B1] bg-[#00B1B1] text-[#151A23] shadow-md"
                        : "border-[#8A94A6]/80 bg-[#151A23] text-[#E6EAF2] group-hover:border-[#E6EAF2]"
                    }`}
                  >
                    {node.tech.name}
                  </span>
                </motion.button>
              </motion.div>
            </div>
          );
        })}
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
