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
const IDLE_SPIN_SPEED = 0.00075; // rad per ~16.6ms frame (gentle ambient orbit)

interface SpiderNode {
  tech: TTechnology;
  baseAngle: number;
  rx: number;
  ry: number;
  x: number;
  y: number;
  index: number;
}

const Tech = () => {
  const [hoveredTech, setHoveredTech] = useState<TTechnology | null>(null);
  const [pinnedTech, setPinnedTech] = useState<TTechnology | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const activeTech = hoveredTech ?? pinnedTech;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const polygonRefs = useRef<(SVGPolygonElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Real-time orbital physics state (no React re-renders per frame)
  const rotationRef = useRef(0);
  const angularVelRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isPausedRef = useRef(false);
  const suppressClickRef = useRef(false);
  const arenaSizeRef = useRef({ width: VIEWBOX_W, height: VIEWBOX_H });
  const targetTiltRef = useRef({ rx: 0, ry: 0, hx: 0, hy: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0, hx: 0, hy: 0 });

  const nodes = useMemo<SpiderNode[]>(() => {
    const total = technologies.length;
    return technologies.map((tech, index) => {
      const baseAngle = -Math.PI / 2 + (2 * Math.PI * index) / total;
      const isOuter = index % 2 === 0;
      const rx = isOuter ? 345 : 215;
      const ry = isOuter ? 255 : 175;

      return {
        tech,
        baseAngle,
        rx,
        ry,
        x: CX + Math.cos(baseAngle) * rx,
        y: CY + Math.sin(baseAngle) * ry,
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

  // Pause idle drift while hovering/focusing a node
  useEffect(() => {
    isPausedRef.current = hoveredTech !== null;
  }, [hoveredTech]);

  // Respect user's motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Scroll-in reveal
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(DESKTOP_MOTION_QUERY, () => {
      if (!wrapperRef.current) return;

      gsap.fromTo(
        wrapperRef.current,
        { scale: 0.92, opacity: 0.35 },
        {
          scale: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top 85%",
            end: "top 30%",
            scrub: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  // Track arena pixel dimensions for GPU-composited node positioning
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;

    const updateSize = () => {
      arenaSizeRef.current = {
        width: arena.clientWidth || VIEWBOX_W,
        height: arena.clientHeight || VIEWBOX_H,
      };
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(arena);
    return () => observer.disconnect();
  }, []);

  /* ---------------------------------------------------------------- *
   * GSAP Ticker: Smooth orbital rotation, inertia decay, 3D tilt,
   * and upright node synchronization at 60/120fps.
   * ---------------------------------------------------------------- */
  useEffect(() => {
    const tick = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime / 16.6667, 2.5);

      if (!isDraggingRef.current && !reduceMotion) {
        // Apply angular momentum decay
        rotationRef.current += angularVelRef.current * dt;
        angularVelRef.current *= Math.pow(0.93, dt);

        if (Math.abs(angularVelRef.current) < 0.00005) {
          angularVelRef.current = 0;
        }

        // Gentle ambient drift when not paused
        if (!isPausedRef.current && Math.abs(angularVelRef.current) < 0.002) {
          rotationRef.current += IDLE_SPIN_SPEED * dt;
        }
      }

      const rot = rotationRef.current;
      const { width, height } = arenaSizeRef.current;
      const scaleX = width / VIEWBOX_W;
      const scaleY = height / VIEWBOX_H;

      const coordsX: number[] = [];
      const coordsY: number[] = [];

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const angle = node.baseAngle + rot;
        const sx = CX + Math.cos(angle) * node.rx;
        const sy = CY + Math.sin(angle) * node.ry;
        coordsX[i] = sx;
        coordsY[i] = sy;

        const line = lineRefs.current[i];
        if (line) {
          line.setAttribute("x2", sx.toFixed(1));
          line.setAttribute("y2", sy.toFixed(1));
        }

        const dot = dotRefs.current[i];
        if (dot) {
          dot.setAttribute("cx", (CX + (sx - CX) * 0.72).toFixed(1));
          dot.setAttribute("cy", (CY + (sy - CY) * 0.72).toFixed(1));
        }

        const el = nodeRefs.current[i];
        if (el) {
          const px = sx * scaleX;
          const py = sy * scaleY;
          el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(
            1
          )}px, 0) translate(-50%, -50%)`;
        }
      }

      // Update concentric spider-web polygons
      for (let r = 0; r < WEB_RING_SCALES.length; r++) {
        const poly = polygonRefs.current[r];
        if (!poly) continue;
        const s = WEB_RING_SCALES[r];
        let pts = "";
        for (let i = 0; i < nodes.length; i++) {
          const px = CX + (coordsX[i] - CX) * s;
          const py = CY + (coordsY[i] - CY) * s;
          pts += `${px.toFixed(1)},${py.toFixed(1)} `;
        }
        poly.setAttribute("points", pts.trim());
      }

      // Smooth 3D magnetic tilt on arena & subtle parallax on center hub
      if (!reduceMotion && arenaRef.current) {
        const tiltEase = 1 - Math.pow(1 - 0.1, dt);
        const cur = currentTiltRef.current;
        const tgt = targetTiltRef.current;
        cur.rx += (tgt.rx - cur.rx) * tiltEase;
        cur.ry += (tgt.ry - cur.ry) * tiltEase;
        cur.hx += (tgt.hx - cur.hx) * tiltEase;
        cur.hy += (tgt.hy - cur.hy) * tiltEase;

        arenaRef.current.style.transform = `rotateX(${cur.rx.toFixed(
          2
        )}deg) rotateY(${cur.ry.toFixed(2)}deg)`;

        if (hubRef.current) {
          hubRef.current.style.transform = `translate3d(${cur.hx.toFixed(
            1
          )}px, ${cur.hy.toFixed(1)}px, 0)`;
        }
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [nodes, reduceMotion]);

  // Drag-to-spin around center hub with angular momentum
  const onArenaPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const arena = arenaRef.current;
    if (!arena) return;

    const rect = arena.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let lastAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
    let lastTime = performance.now();
    let totalDistance = 0;
    let lastX = e.clientX;
    let lastY = e.clientY;

    isDraggingRef.current = true;
    setIsDragging(true);
    angularVelRef.current = 0;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - lastX;
      const dy = ev.clientY - lastY;
      totalDistance += Math.hypot(dx, dy);
      lastX = ev.clientX;
      lastY = ev.clientY;

      const currAngle = Math.atan2(
        ev.clientY - centerY,
        ev.clientX - centerX
      );
      const deltaAngle = Math.atan2(
        Math.sin(currAngle - lastAngle),
        Math.cos(currAngle - lastAngle)
      );

      const now = performance.now();
      const dt = Math.max((now - lastTime) / 16.6667, 0.4);
      angularVelRef.current = deltaAngle / dt;
      rotationRef.current += deltaAngle;

      lastAngle = currAngle;
      lastTime = now;
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);

      isDraggingRef.current = false;
      setIsDragging(false);

      if (totalDistance > 5) {
        suppressClickRef.current = true;
        // Clamp release velocity so flicks feel smooth and controlled
        angularVelRef.current = Math.max(
          Math.min(angularVelRef.current, 0.14),
          -0.14
        );
      } else {
        angularVelRef.current = 0;
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  // Subtle 3D magnetic tilt as cursor moves over the web
  const onArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    targetTiltRef.current = {
      rx: -ny * 4.5,
      ry: nx * 4.5,
      hx: nx * 6,
      hy: ny * 6,
    };
  };

  const onArenaPointerLeave = () => {
    targetTiltRef.current = { rx: 0, ry: 0, hx: 0, hy: 0 };
  };

  const handleNodeClick = (tech: TTechnology) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setPinnedTech((prev) => (prev?.name === tech.name ? null : tech));
  };

  return (
    <>
      <Header useMotion={true} {...config.sections.techStack} />

      {/* Desktop / Tablet: Interactive Orbital Spider-Web Skill Network */}
      <div
        ref={wrapperRef}
        style={{ perspective: "1100px" }}
        className="relative mx-auto mt-10 hidden w-full max-w-[860px] md:block"
      >
        <div
          ref={arenaRef}
          onPointerDown={onArenaPointerDown}
          onPointerMove={onArenaPointerMove}
          onPointerLeave={onArenaPointerLeave}
          style={{ transformStyle: "preserve-3d", touchAction: "pan-y" }}
          className={`relative flex aspect-[860/660] w-full select-none items-center justify-center ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {/* Subtle radial ambience */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle_at_center,rgba(245,247,243,0.06)_0%,rgba(199,252,99,0.04)_45%,transparent_72%)] blur-xl"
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
                ref={(el) => {
                  polygonRefs.current[ringIdx] = el;
                }}
                points={points}
                fill="none"
                stroke="#858F81"
                strokeWidth={1}
                strokeDasharray={ringIdx === 0 ? "3 5" : undefined}
                opacity={ringIdx === 0 ? 0.16 : 0.22}
              />
            ))}

            {/* Radial spider lines from center hub to each skill */}
            {nodes.map((node, index) => {
              const isActive = activeTech?.name === node.tech.name;
              const hasSelection = activeTech !== null;

              return (
                <g key={node.tech.name}>
                  <line
                    ref={(el) => {
                      lineRefs.current[index] = el;
                    }}
                    x1={CX}
                    y1={CY}
                    x2={node.x}
                    y2={node.y}
                    stroke={isActive ? "#C7FC63" : "#858F81"}
                    strokeWidth={isActive ? 2 : 1.25}
                    filter={isActive ? "url(#spider-glow)" : undefined}
                    opacity={isActive ? 0.95 : hasSelection ? 0.22 : 0.45}
                    className="transition-opacity duration-200"
                  />
                  <circle
                    ref={(el) => {
                      dotRefs.current[index] = el;
                    }}
                    cx={CX + (node.x - CX) * 0.72}
                    cy={CY + (node.y - CY) * 0.72}
                    r={isActive ? 3 : 2}
                    fill={isActive ? "#C7FC63" : "#858F81"}
                    opacity={isActive ? 0.95 : hasSelection ? 0.25 : 0.45}
                  />
                </g>
              );
            })}
          </svg>

          {/* Center Core Hub (click to clear pinned skill) */}
          <div
            ref={hubRef}
            onClick={() => {
              if (!suppressClickRef.current && pinnedTech) {
                setPinnedTech(null);
              }
            }}
            className={`relative z-20 flex h-32 w-32 flex-col items-center justify-center rounded-full border bg-[#060A08] p-4 text-center shadow-[0_0_40px_rgba(0,0,0,0.65)] transition-colors duration-200 lg:h-36 lg:w-36 ${
              pinnedTech
                ? "cursor-pointer border-[#C7FC63]/70"
                : "border-[#B8C1B4]/60"
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 animate-pulse rounded-full border border-[#858F81]/50"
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
                    draggable={false}
                    className="h-11 w-11 object-contain lg:h-12 lg:w-12"
                  />
                  <span className="font-mono text-xs font-semibold tracking-wide text-[#F5F7F3]">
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
                  className="flex flex-col items-center gap-1.5"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#C7FC63] shadow-[0_0_10px_rgba(199,252,99,0.85)]"
                  />
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#F5F7F3] lg:text-[13px]">
                    Core
                    <br />
                    Stack
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Skill nodes orbiting along the web while staying upright */}
          {nodes.map((node, index) => {
            const isActive = activeTech?.name === node.tech.name;

            return (
              <div
                key={node.tech.name}
                ref={(el) => {
                  nodeRefs.current[index] = el;
                }}
                className="absolute left-0 top-0 z-10"
                style={{
                  transform: `translate3d(${node.x}px, ${node.y}px, 0) translate(-50%, -50%)`,
                  willChange: "transform",
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.75 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.35,
                    delay: 0.15 + node.index * 0.03,
                    ease: "easeOut",
                  }}
                  className="relative flex flex-col items-center"
                >
                  <motion.button
                    type="button"
                    onMouseEnter={() => setHoveredTech(node.tech)}
                    onMouseLeave={() => setHoveredTech(null)}
                    onFocus={() => setHoveredTech(node.tech)}
                    onBlur={() => setHoveredTech(null)}
                    onClick={() => handleNodeClick(node.tech)}
                    whileHover={{ scale: 1.14 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 360, damping: 22 }}
                    aria-label={node.tech.name}
                    aria-pressed={pinnedTech?.name === node.tech.name}
                    className={`group relative flex h-14 w-14 items-center justify-center rounded-full border transition-all duration-200 lg:h-16 lg:w-16 ${
                      isActive
                        ? "border-[#C7FC63] bg-[#060A08] shadow-[0_0_24px_rgba(199,252,99,0.32)]"
                        : "border-[#858F81]/60 bg-[#0A100D] shadow-[0_8px_24px_rgba(0,0,0,0.5)] hover:border-[#F5F7F3]"
                    }`}
                  >
                    <img
                      src={node.tech.icon}
                      alt={node.tech.name}
                      draggable={false}
                      className="h-8 w-8 object-contain lg:h-9 lg:w-9"
                    />

                    <span
                      className={`pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-all duration-200 ${
                        isActive
                          ? "border-[#C7FC63] bg-[#C7FC63] text-[#010302] shadow-md"
                          : "border-[#858F81]/80 bg-[#060A08] text-[#F5F7F3] group-hover:border-[#F5F7F3]"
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
            className="flex items-center gap-3 rounded-xl border border-[#858F81]/40 bg-[#060A08]/90 px-3 py-2.5"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#010302] p-1.5">
              <img
                src={technology.icon}
                alt={technology.name}
                className="h-full w-full object-contain"
              />
            </div>
            <p className="truncate font-mono text-xs font-medium text-[#F5F7F3]">
              {technology.name}
            </p>
          </motion.div>
        ))}
      </div>
    </>
  );
};

export default SectionWrapper(Tech, "tech-skills");
