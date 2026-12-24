import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { github } from "../../assets";

const tagMarkerColors = [
  "text-[#7FA6F5]",
  "text-[#A98BE8]",
  "text-[#4FD1AE]",
  "text-[#F58FA8]",
];

const EASE = [0.22, 1, 0.36, 1] as const;

export interface TShowcaseItem {
  name: string;
  description: string;
  tags: {
    name: string;
    color: string;
  }[];
  image: string;
  sourceCodeLink: string;
  videoDemoLink?: string;
  icon?: string;
  iconBg?: string;
}

const getTeaser = (desc: string) => {
  const lines = desc
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => line.replace(/^[•\-*]\s*/, ""));
  return lines[0] || "";
};

const formatIndex = (index: number) => String(index + 1).padStart(2, "0");

/* ------------------------------------------------------------------ *
 * Full-bleed dark editorial panel face for the 3D curved carousel
 * ------------------------------------------------------------------ */
const CardFace: React.FC<{
  item: TShowcaseItem;
  index: number;
  isCentered: boolean;
  hovered: boolean;
  imgRef?: (node: HTMLImageElement | null) => void;
}> = ({ item, index, isCentered, hovered, imgRef }) => {
  const primaryTag = item.tags[0]?.name;
  const visibleTags = item.tags.slice(0, 3);

  return (
    <div
      className={`group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[22px] border bg-[#0B0D12] text-left transition-colors duration-500 ${
        hovered || isCentered
          ? "border-[#00B1B1]/45 shadow-[0_30px_80px_-15px_rgba(0,0,0,0.85),0_0_40px_-12px_rgba(0,177,177,0.22)]"
          : "border-white/[0.09] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.75)]"
      }`}
    >
      {/* Full-bleed imagery with inner parallax hook */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          ref={imgRef}
          src={item.image}
          alt={item.name}
          loading="lazy"
          draggable={false}
          className="h-full w-full select-none object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          style={{ willChange: "transform" }}
        />

        {/* Cinematic vignette + bottom editorial scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080A0E] via-[#080A0E]/55 to-[#080A0E]/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080A0E]/60 via-transparent to-transparent opacity-80" />

        {/* Subtle top specular rim light */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      </div>

      {/* Top editorial metadata bar */}
      <div className="relative z-10 flex items-center justify-between p-5 lg:p-6">
        <div className="flex items-center gap-2.5">
          <span
            className={`font-mono text-[12px] font-medium tracking-[0.2em] tabular-nums transition-colors duration-300 ${
              isCentered || hovered ? "text-[#00B1B1]" : "text-[#E6EAF2]/65"
            }`}
          >
            {formatIndex(index)}
          </span>
          {primaryTag && (
            <span className="rounded-full border border-white/10 bg-[#0B0D12]/55 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B4BCCB] backdrop-blur-md">
              {primaryTag}
            </span>
          )}
        </div>

        <span
          aria-hidden="true"
          className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#0B0D12]/55 text-[#E6EAF2] backdrop-blur-md transition-all duration-300 ${
            hovered
              ? "translate-x-0.5 -translate-y-0.5 border-[#00B1B1]/60 bg-[#00B1B1]/15 text-[#00B1B1]"
              : "opacity-75"
          }`}
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 17L17 7M17 7H9M17 7v8"
            />
          </svg>
        </span>
      </div>

      {/* Bottom editorial copy & minimal stack */}
      <div className="relative z-10 p-5 pt-0 lg:p-6 lg:pt-0">
        <h3 className="font-display text-[22px] font-bold leading-[1.15] tracking-tight text-[#E6EAF2] drop-shadow-sm lg:text-[26px]">
          {item.name}
        </h3>

        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#B4BCCB]/90 lg:text-[14px]">
          {getTeaser(item.description)}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {visibleTags.map((tag) => (
            <span
              key={tag.name}
              className="rounded-full border border-white/[0.08] bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] text-[#E6EAF2]/85 backdrop-blur-sm"
            >
              {tag.name}
            </span>
          ))}
          {item.tags.length > 3 && (
            <span className="px-1 font-mono text-[11px] text-[#8A94A6]">
              +{item.tags.length - 3}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ *
 * Desktop 3D curved panel wrapper. The parent GSAP loop drives the
 * cylindrical 3D transform (translate3d, rotateY, scale, opacity) on
 * slotRef and horizontal parallax on imgRef at 60/120fps.
 * ------------------------------------------------------------------ */
export const ArcCard: React.FC<{
  item: TShowcaseItem;
  index: number;
  isCentered: boolean;
  hovered: boolean;
  dimmed: boolean;
  reduceMotion: boolean;
  onHover: (hovered: boolean) => void;
  onSelect: () => void;
  slotRef: (node: HTMLDivElement | null) => void;
  imgRef: (node: HTMLImageElement | null) => void;
}> = ({
  item,
  index,
  isCentered,
  hovered,
  dimmed,
  reduceMotion,
  onHover,
  onSelect,
  slotRef,
  imgRef,
}) => {
  const spring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 260, damping: 28 };

  return (
    <div
      ref={slotRef}
      className="absolute left-1/2 top-1/2 h-[300px] w-[480px] max-w-[84vw] -translate-x-1/2 -translate-y-1/2 sm:h-[340px] sm:w-[540px] lg:h-[410px] lg:w-[660px] xl:h-[460px] xl:w-[740px]"
      style={{
        willChange: "transform, opacity",
        transformStyle: "preserve-3d",
      }}
    >
      <motion.button
        type="button"
        onMouseEnter={() => onHover(true)}
        onMouseLeave={() => onHover(false)}
        onFocus={() => onHover(true)}
        onBlur={() => onHover(false)}
        onClick={onSelect}
        aria-label={`View details for ${item.name}`}
        className="block h-full w-full cursor-pointer rounded-[22px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B1B1]"
        animate={{
          y: hovered ? -14 : 0,
          scale: hovered ? 1.03 : 1,
          opacity: dimmed && !hovered ? 0.28 : 1,
        }}
        transition={spring}
      >
        <CardFace
          item={item}
          index={index}
          isCentered={isCentered}
          hovered={hovered}
          imgRef={imgRef}
        />
      </motion.button>
    </div>
  );
};

/* ------------------------------------------------------------------ *
 * Mobile editorial list card
 * ------------------------------------------------------------------ */
export const ListCard: React.FC<{
  item: TShowcaseItem;
  index: number;
  revealed: boolean;
  onSelect: () => void;
}> = ({ item, index, revealed, onSelect }) => (
  <motion.button
    type="button"
    onClick={onSelect}
    initial={false}
    animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 18 }}
    transition={{
      duration: 0.55,
      ease: EASE,
      delay: revealed ? Math.min(index * 0.04, 0.4) : 0,
    }}
    className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12161F] p-3 text-left text-[#E6EAF2] shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition-colors active:scale-[0.99] hover:border-[#00B1B1]/40"
  >
    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#0B0D12]">
      <img
        src={item.image}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <span className="absolute left-1.5 top-1.5 rounded bg-[#0B0D12]/75 px-1.5 py-0.5 font-mono text-[10px] text-[#00B1B1] backdrop-blur-sm">
        {formatIndex(index)}
      </span>
    </div>
    <div className="min-w-0 flex-1">
      <h3 className="truncate font-display text-[16px] font-bold text-[#E6EAF2]">
        {item.name}
      </h3>
      <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-[#8A94A6]">
        {getTeaser(item.description)}
      </p>
      {item.tags[0] && (
        <span className="mt-1.5 inline-block font-mono text-[10px] uppercase tracking-wider text-[#00B1B1]/85">
          {item.tags[0].name}
        </span>
      )}
    </div>
    <svg
      className="h-4 w-4 shrink-0 text-[#8A94A6] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-[#00B1B1]"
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
  </motion.button>
);

/* ------------------------------------------------------------------ *
 * Cinematic expanded project modal with Prev / Next navigation
 * ------------------------------------------------------------------ */
export const ProjectDetail: React.FC<{
  item: TShowcaseItem | null;
  activeIndex: number | null;
  totalCount: number;
  onClose: () => void;
  onNavigate?: (direction: -1 | 1) => void;
}> = ({ item, activeIndex, totalCount, onClose, onNavigate }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!item) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && onNavigate) onNavigate(-1);
      if (e.key === "ArrowRight" && onNavigate) onNavigate(1);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [item, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Translucent dark curtain */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            aria-hidden="true"
            className="absolute inset-0 bg-[#07090D]/85 backdrop-blur-lg"
          />

          {/* Expanded cinematic card */}
          <motion.div
            key={item.name}
            initial={{ opacity: 0, scale: 0.92, y: 36 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="showcase-detail-title"
            className="relative z-10 flex max-h-[86vh] min-h-0 w-full max-w-3xl flex-col overflow-hidden rounded-[24px] border border-white/10 bg-[#11151E] text-[#E6EAF2] shadow-[0_40px_100px_rgba(0,0,0,0.8)]"
          >
            {/* Full-bleed hero image header */}
            <div className="relative h-[220px] w-full shrink-0 overflow-hidden bg-[#0B0D12] sm:h-[320px]">
              <img
                src={item.image}
                alt={item.name}
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#11151E] via-[#11151E]/35 to-[#07090D]/40" />

              {activeIndex !== null && (
                <div className="absolute left-5 top-5 z-20 rounded-full border border-white/10 bg-[#0B0D12]/65 px-3 py-1 font-mono text-[11px] tracking-[0.2em] text-[#00B1B1] backdrop-blur-md">
                  {formatIndex(activeIndex)} / {String(totalCount).padStart(2, "0")}
                </div>
              )}

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="absolute right-4 top-4 z-30 rounded-full border border-white/20 bg-[#0B0D12]/70 p-2.5 text-[#E6EAF2] backdrop-blur-md transition-all hover:scale-105 hover:border-[#00B1B1] hover:text-[#00B1B1]"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Scrollable body */}
            <div
              className="custom-scrollbar flex-1 overflow-y-auto px-6 pb-6 pt-2 sm:px-8"
              data-lenis-prevent
            >
              <div className="flex items-center gap-4">
                {item.icon && (
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 shadow-sm"
                    style={{ backgroundColor: item.iconBg || "#1A212C" }}
                  >
                    <img
                      src={item.icon}
                      alt=""
                      className="h-[60%] w-[60%] object-contain"
                    />
                  </div>
                )}
                <h2
                  id="showcase-detail-title"
                  className="font-display text-2xl font-bold text-[#E6EAF2] sm:text-3xl"
                >
                  {item.name}
                </h2>
              </div>

              <div className="mt-5 space-y-2.5 text-[14px] leading-relaxed text-[#C7D0DF] sm:text-[15px]">
                {item.description.split("\n").map((line, i) => {
                  const trimmed = line.trim();
                  if (!trimmed) return null;
                  const cleanLine = trimmed.replace(/^[•\-*]\s*/, "");
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00B1B1]" />
                      <span>{cleanLine}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {item.tags.map((tag, index) => (
                  <span
                    key={tag.name}
                    className={`rounded-full border border-white/[0.08] bg-[#181E2B] px-3 py-1 font-mono text-[12px] font-medium ${
                      tagMarkerColors[index % tagMarkerColors.length]
                    }`}
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer with Prev / Next + CTAs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#151A25] px-6 py-4 sm:px-8">
              {onNavigate ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(-1)}
                    aria-label="Previous project"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#1B2230] text-[#E6EAF2] transition-colors hover:border-[#00B1B1] hover:text-[#00B1B1]"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(1)}
                    aria-label="Next project"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#1B2230] text-[#E6EAF2] transition-colors hover:border-[#00B1B1] hover:text-[#00B1B1]"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              ) : (
                <div />
              )}

              <div className="flex flex-wrap items-center gap-3">
                {item.videoDemoLink && (
                  <a
                    href={item.videoDemoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-xl bg-[#00B1B1] px-5 py-2.5 font-sans text-sm font-semibold text-[#0B0D12] shadow-sm transition-colors hover:bg-[#00C8C8]"
                  >
                    <svg className="h-4 w-4 fill-[#0B0D12]" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    Watch Demo
                  </a>
                )}
                <a
                  href={item.sourceCodeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1B2230] px-5 py-2.5 font-sans text-sm font-semibold text-[#E6EAF2] transition-colors hover:border-[#00B1B1]/50 hover:bg-[#222B3C]"
                >
                  <img
                    src={github}
                    alt=""
                    className="h-4 w-4 object-contain"
                  />
                  Source Code
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
