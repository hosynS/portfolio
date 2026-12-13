import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionWrapper } from "../../hoc";
import { technologies } from "../../constants";
import { config } from "../../constants/config";
import { Header } from "../atoms/Header";
import { DESKTOP_MOTION_QUERY, gsap } from "../../utils/gsap";
import type { TTechnology } from "../../types";

interface OrbitRingProps {
  items: TTechnology[];
  radius: number;
  durationSeconds: number;
  reverse?: boolean;
  activeTech: TTechnology | null;
  onHoverTech: (tech: TTechnology | null) => void;
}

const OrbitRing: React.FC<OrbitRingProps> = ({
  items,
  radius,
  durationSeconds,
  reverse = false,
  activeTech,
  onHoverTech,
}) => {
  const ringAnim = reverse ? "animate-orbit-reverse" : "animate-orbit";
  const uprightAnim = reverse
    ? "animate-orbit-reverse-keep-upright"
    : "animate-orbit-keep-upright";

  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{
        width: radius * 2,
        height: radius * 2,
        ["--orbit-duration" as string]: `${durationSeconds}s`,
      }}
    >
      {/* Orbital track */}
      <div
        className={`absolute inset-0 rounded-full ${
          reverse
            ? "border border-dashed border-[#C7C1BE]/60"
            : "border border-[#A3A3A3]/60"
        }`}
      />

      {/* Rotating ring */}
      <div className={`relative h-full w-full ${ringAnim}`}>
        {items.map((tech, idx) => {
          const angle = (360 / items.length) * idx;
          const isActive = activeTech?.name === tech.name;

          return (
            <div
              key={tech.name}
              className="absolute left-1/2 top-1/2"
              style={{
                transform: `translate(-50%, -50%) rotate(${angle}deg) translate(${radius}px) rotate(${-angle}deg)`,
              }}
            >
              <div className={uprightAnim}>
                <motion.button
                  type="button"
                  onMouseEnter={() => onHoverTech(tech)}
                  onMouseLeave={() => onHoverTech(null)}
                  onFocus={() => onHoverTech(tech)}
                  onBlur={() => onHoverTech(null)}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 360, damping: 22 }}
                  aria-label={tech.name}
                  className={`pointer-events-auto group relative flex h-16 w-16 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 lg:h-[72px] lg:w-[72px] ${
                    isActive
                      ? "border-[#F1F1F1] bg-[#1a1a1a] shadow-[0_0_24px_rgba(241,241,241,0.28)]"
                      : "border-[#A3A3A3]/60 bg-[#141414]/90 shadow-[0_8px_24px_rgba(0,0,0,0.5)] hover:border-[#F1F1F1]"
                  }`}
                >
                  <img
                    src={tech.icon}
                    alt={tech.name}
                    className="relative z-10 h-9 w-9 object-contain lg:h-10 lg:w-10"
                  />

                  <span
                    className={`pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-all duration-200 ${
                      isActive
                        ? "border-[#111111] bg-[#F1F1F1] text-[#111111] opacity-100 shadow-md"
                        : "border-[#A3A3A3] bg-[#111111]/95 text-[#F1F1F1] opacity-100 group-hover:border-[#F1F1F1]"
                    }`}
                  >
                    {tech.name}
                  </span>
                </motion.button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Tech = () => {
  const [activeTech, setActiveTech] = useState<TTechnology | null>(null);
  const arenaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(DESKTOP_MOTION_QUERY, () => {
      if (!arenaRef.current) return;

      gsap.fromTo(
        arenaRef.current,
        { scale: 0.9, opacity: 0.35 },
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

  const innerRing = technologies.slice(0, 5);
  const outerRing = technologies.slice(5);

  return (
    <>
      <Header useMotion={true} {...config.sections.techStack} />

      {/* Desktop / Tablet: Dual-Ring Orbital Constellation */}
      <div
        ref={arenaRef}
        className="orbit-arena relative mx-auto mt-10 hidden h-[600px] w-full max-w-4xl items-center justify-center md:flex lg:h-[640px]"
      >
        {/* Subtle radial ambience */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle_at_center,rgba(241,241,241,0.06)_0%,rgba(199,193,190,0.03)_45%,transparent_72%)] blur-xl"
        />

        {/* Center Core Hub */}
        <div className="relative z-20 flex h-36 w-36 flex-col items-center justify-center rounded-full border border-[#C7C1BE]/60 bg-[#111111]/95 p-4 text-center shadow-[0_0_40px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 animate-pulse rounded-full border border-[#A3A3A3]/60"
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
                  className="h-12 w-12 object-contain"
                />
                <span className="font-mono text-xs font-semibold tracking-wide text-[#F1F1F1]">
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
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A3A3A3]">
                  Core Stack
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Inner & Outer Orbits */}
        <OrbitRing
          items={innerRing}
          radius={155}
          durationSeconds={34}
          activeTech={activeTech}
          onHoverTech={setActiveTech}
        />
        <OrbitRing
          items={outerRing}
          radius={265}
          durationSeconds={48}
          reverse
          activeTech={activeTech}
          onHoverTech={setActiveTech}
        />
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
            <div
              className="hexagon-bg flex h-20 w-20 items-center justify-center rounded-full"
            >
              <img
                src={technology.icon}
                alt={technology.name}
                className="h-11 w-11 object-contain"
              />
            </div>
            <p className="text-center font-mono text-xs font-medium text-[#C7C1BE]">
              {technology.name}
            </p>
          </motion.div>
        ))}
      </div>
    </>
  );
};

export default SectionWrapper(Tech, "tech-skills");
