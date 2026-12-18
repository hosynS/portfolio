import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionWrapper } from "../../hoc";
import { technologies } from "../../constants";
import { config } from "../../constants/config";
import { Header } from "../atoms/Header";
import { DESKTOP_MOTION_QUERY, gsap } from "../../utils/gsap";
import type { TTechnology } from "../../types";

const VIEWBOX_W = 840;
const VIEWBOX_H = 640;
const CX = VIEWBOX_W / 2;
const CY = VIEWBOX_H / 2;
const WEB_RING_SCALES = [0.38, 0.72];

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
      const rx = isOuter ? 335 : 220;
      const ry = isOuter ? 250 : 165;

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

      {/* Desktop / Tablet: Radial Spider-Line Skill Network */}
      <div
        ref={arenaRef}
        className="relative mx-auto mt-10 hidden aspect-[840/640] w-full max-w-[840px] items-center justify-center md:flex"
      >
        {/* Subtle radial ambience */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle_at_center,rgba(230,234,242,0.06)_0%,rgba(176,141,232,0.03)_45%,transparent_72%)] blur-xl"
        />

        {/* Spider web rings & radial spoke lines */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <filter id="spider-glow" x="-30%" y="-30%" width="160%" height="160%">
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
              opacity={ringIdx === 0 ? 0.16 : 0.2}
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
                  stroke={isActive ? "#DFC5FE" : "#8A94A6"}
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
                {/* Subtle node anchor dot at the web intersection */}
                <circle
                  cx={CX + (node.x - CX) * 0.72}
                  cy={CY + (node.y - CY) * 0.72}
                  r={isActive ? 3 : 2}
                  fill={isActive ? "#DFC5FE" : "#8A94A6"}
                  opacity={isActive ? 0.95 : hasSelection ? 0.25 : 0.45}
                />
              </g>
            );
          })}
        </svg>

        {/* Center Core Hub */}
        <div className="relative z-20 flex h-32 w-32 flex-col items-center justify-center rounded-full border border-[#B4BCCB]/60 bg-[#151A23]/95 p-4 text-center shadow-[0_0_40px_rgba(0,0,0,0.65)] backdrop-blur-xl lg:h-36 lg:w-36">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 animate-pulse rounded-full border border-[#8A94A6]/60"
          />
          <AnimatePresence mode="wait">
            {activeTech ? (
              <motion.div
                key={activeTech.name}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.2 }}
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
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center gap-1"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A94A6]">
                  Core Stack
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Skill nodes at the end of each spider line */}
        {nodes.map((node) => {
          const isActive = activeTech?.name === node.tech.name;

          return (
            <motion.div
              key={node.tech.name}
              initial={{ opacity: 0, scale: 0.7 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.35,
                delay: 0.25 + node.index * 0.04,
                ease: "easeOut",
              }}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${(node.x / VIEWBOX_W) * 100}%`,
                top: `${(node.y / VIEWBOX_H) * 100}%`,
              }}
            >
              <motion.button
                type="button"
                onMouseEnter={() => setActiveTech(node.tech)}
                onMouseLeave={() => setActiveTech(null)}
                onFocus={() => setActiveTech(node.tech)}
                onBlur={() => setActiveTech(null)}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 360, damping: 22 }}
                aria-label={node.tech.name}
                className={`group relative flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 lg:h-14 lg:w-14 ${
                  isActive
                    ? "border-[#DFC5FE] bg-[#141922] shadow-[0_0_24px_rgba(223,197,254,0.32)]"
                    : "border-[#8A94A6]/60 bg-[#1A212C]/95 shadow-[0_8px_24px_rgba(0,0,0,0.5)] hover:border-[#E6EAF2]"
                }`}
              >
                <img
                  src={node.tech.icon}
                  alt={node.tech.name}
                  className="relative z-10 h-7 w-7 object-contain lg:h-8 lg:w-8"
                />

                <span
                  className={`pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-all duration-200 ${
                    isActive
                      ? "border-[#DFC5FE] bg-[#DFC5FE] text-[#151A23] shadow-md"
                      : "border-[#8A94A6]/80 bg-[#151A23]/95 text-[#E6EAF2] group-hover:border-[#E6EAF2]"
                  }`}
                >
                  {node.tech.name}
                </span>
              </motion.button>
            </motion.div>
          );
        })}
      </div>

      {/* Mobile: Floating Orbs */}
      <div className="mt-10 flex flex-wrap justify-center gap-6 md:hidden">
        {technologies.map((technology, index) => (
          <motion.div
            key={technology.name}
            animate={{ y: [0, -8, 0] }}
            transition={{
              duration: 3.2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.14,
            }}
            className="flex w-24 flex-col items-center gap-2.5"
          >
            <div className="hexagon-bg flex h-20 w-20 items-center justify-center rounded-full">
              <img
                src={technology.icon}
                alt={technology.name}
                className="h-11 w-11 object-contain"
              />
            </div>
            <p className="text-center font-mono text-xs font-medium text-[#B4BCCB]">
              {technology.name}
            </p>
          </motion.div>
        ))}
      </div>
    </>
  );
};

export default SectionWrapper(Tech, "tech-skills");
