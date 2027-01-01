import React, { useEffect, useId, useRef } from "react";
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
  isCentered: boolean;
  hovered: boolean;
  imgRef?: (node: HTMLImageElement | null) => void;
  onImageRatio?: (ratio: number) => void;
}> = ({ item, isCentered, hovered, imgRef, onImageRatio }) => {
  const visibleTags = item.tags.slice(0, 3);
  const isLit = hovered || isCentered;
  const clipId = `canvas-glass-${useId().replace(/:/g, "")}`;

  // Curved canvas-glass path (0..100 viewBox) with gentle symmetrical bow
  const glassPath =
    "M 1.6 5.2 Q 1.6 1.2 4.8 1.2 Q 50 2.6 95.2 1.2 Q 98.4 1.2 98.4 5.2 Q 99.8 50 98.4 94.8 Q 98.4 98.8 95.2 98.8 Q 50 97.4 4.8 98.8 Q 1.6 98.8 1.6 94.8 Q 0.2 50 1.6 5.2 Z";
  const glassClipPath =
    "M 0.016 0.052 Q 0.016 0.012 0.048 0.012 Q 0.5 0.026 0.952 0.012 Q 0.984 0.012 0.984 0.052 Q 0.998 0.5 0.984 0.948 Q 0.984 0.988 0.952 0.988 Q 0.5 0.974 0.048 0.988 Q 0.016 0.988 0.016 0.948 Q 0.002 0.5 0.016 0.052 Z";

  return (
    <div
      className={`group relative flex h-full w-full flex-col rounded-[22px] text-left transition-all duration-500 ${
        isLit
          ? "shadow-[0_34px_90px_-18px_rgba(0,0,0,0.92),0_14px_34px_-12px_rgba(0,0,0,0.8),0_0_48px_-14px_rgba(0,177,177,0.28)]"
          : "shadow-[0_26px_65px_-16px_rgba(0,0,0,0.82),0_10px_24px_-12px_rgba(0,0,0,0.7)]"
      }`}
    >
      {/* Curved canvas-glass clipPath definition */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={glassClipPath} />
          </clipPath>
        </defs>
      </svg>

      {/* Clipped curved-glass card body */}
      <div
        style={{ clipPath: `url(#${clipId})` }}
        className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#131823] via-[#0B0E14] to-[#080A0F]"
      >
        {/* Cylindrical glass curvature shading (brighter center bow, softer edge falloff) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(90deg,rgba(3,5,9,0.45)_0%,rgba(255,255,255,0.03)_22%,rgba(255,255,255,0.09)_50%,rgba(255,255,255,0.03)_78%,rgba(3,5,9,0.45)_100%)] transition-opacity duration-500 ${
            isLit ? "opacity-100" : "opacity-75"
          }`}
        />

        {/* Subtle diagonal studio key-light across the curved glass surface */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(120deg,rgba(255,255,255,0.07)_0%,transparent_36%,transparent_68%,rgba(0,177,177,0.06)_100%)] transition-opacity duration-500 ${
            isLit ? "opacity-100" : "opacity-60"
          }`}
        />

        {/* Top visual stage: uniform height across cards, width fits ~16:10 image */}
        <div className="relative h-[210px] w-full shrink-0 overflow-hidden bg-[#090B10] sm:h-[240px] lg:h-[300px] xl:h-[340px]">
          {/* Ambient radial backlight behind the media */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(0,177,177,0.14),rgba(127,166,245,0.06)_48%,transparent_76%)] transition-opacity duration-500 ${
              isLit ? "opacity-100" : "opacity-45"
            }`}
          />

          <img
            ref={imgRef}
            src={item.image}
            alt={item.name}
            loading="lazy"
            draggable={false}
            onLoad={(e) => {
              const { naturalWidth, naturalHeight } = e.currentTarget;
              if (naturalWidth > 0 && naturalHeight > 0 && onImageRatio) {
                onImageRatio(naturalWidth / naturalHeight);
              }
            }}
            className="relative z-0 h-full w-full select-none object-contain object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            style={{ willChange: "transform" }}
          />

          {/* Cinematic edge vignette for depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_54%,rgba(7,9,13,0.72)_100%)]"
          />

          {/* Atmospheric bottom blend into the layered footer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#0D121B] via-[#0D121B]/45 to-transparent"
          />

          {/* Top-right expand indicator */}
          <span
            aria-hidden="true"
            className={`absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border bg-[#0B0D12]/75 text-[#E6EAF2] shadow-[0_6px_18px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md transition-all duration-300 ${
              hovered
                ? "translate-x-0.5 -translate-y-0.5 border-[#00B1B1]/65 bg-[#00B1B1]/20 text-[#00B1B1] shadow-[0_8px_22px_rgba(0,177,177,0.28),inset_0_1px_0_rgba(255,255,255,0.22)]"
                : "border-white/15 opacity-85"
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

        {/* Dedicated layered dark glass editorial footer */}
        <div className="relative z-10 shrink-0 bg-gradient-to-b from-[#111622]/95 via-[#0E131D]/98 to-[#0B0E16] px-4 py-3 backdrop-blur-md sm:px-5 sm:py-3.5 lg:px-6 lg:py-4">
          {/* Luminous hairline divider */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent transition-colors duration-500 ${
              isLit ? "via-[#00B1B1]/45" : "via-white/[0.12]"
            }`}
          />

          {/* Subtle ambient corner glow inside footer */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_0%,rgba(0,177,177,0.10),transparent_62%)] transition-opacity duration-500 ${
              isLit ? "opacity-100" : "opacity-0"
            }`}
          />

          <div className="relative flex items-baseline justify-between gap-3">
            <h3 className="truncate font-display text-[18px] font-bold leading-tight tracking-tight text-[#E6EAF2] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] sm:text-[20px] lg:text-[22px]">
              {item.name}
            </h3>
          </div>

          <p className="relative mt-1 line-clamp-1 text-[12px] leading-relaxed text-[#B4BCCB] sm:text-[13px] lg:line-clamp-2">
            {getTeaser(item.description)}
          </p>

          <div className="relative mt-2.5 flex flex-wrap items-center gap-1.5">
            {visibleTags.map((tag) => (
              <span
                key={tag.name}
                className="rounded-full border border-white/[0.09] bg-gradient-to-b from-white/[0.08] to-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-[#E6EAF2]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:text-[11px]"
              >
                {tag.name}
              </span>
            ))}
            {item.tags.length > 3 && (
              <span className="px-1 font-mono text-[10px] text-[#8A94A6] sm:text-[11px]">
                +{item.tags.length - 3}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Crisp curved-glass rim border overlay */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      >
        <path
          d={glassPath}
          fill="none"
          vectorEffect="non-scaling-stroke"
          stroke={isLit ? "rgba(0, 177, 177, 0.55)" : "rgba(255, 255, 255, 0.11)"}
          strokeWidth={isLit ? 1.5 : 1}
          className="transition-colors duration-500"
        />
      </svg>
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
  isCentered: boolean;
  hovered: boolean;
  dimmed: boolean;
  reduceMotion: boolean;
  onHover: (hovered: boolean) => void;
  onSelect: () => void;
  slotRef: (node: HTMLDivElement | null) => void;
  imgRef: (node: HTMLImageElement | null) => void;
  onImageRatio: (ratio: number) => void;
}> = ({
  item,
  isCentered,
  hovered,
  dimmed,
  reduceMotion,
  onHover,
  onSelect,
  slotRef,
  imgRef,
  onImageRatio,
}) => {
  const spring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 260, damping: 28 };

  return (
    <div
      ref={slotRef}
      className="absolute left-1/2 top-1/2 max-w-[84vw] -translate-x-1/2 -translate-y-1/2"
      style={{
        width: "544px",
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
          isCentered={isCentered}
          hovered={hovered}
          imgRef={imgRef}
          onImageRatio={onImageRatio}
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
    className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-br from-[#141925] via-[#10141E] to-[#0B0E15] p-3 text-left text-[#E6EAF2] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.09)] transition-all duration-300 active:scale-[0.99] hover:border-[#00B1B1]/45 hover:shadow-[0_22px_48px_-12px_rgba(0,0,0,0.75),0_0_28px_-10px_rgba(0,177,177,0.22),inset_0_1px_0_rgba(255,255,255,0.14)]"
  >
    {/* Subtle top specular highlight */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent transition-colors duration-300 group-hover:via-[#00B1B1]/45"
    />

    <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-[#090B10] ring-1 ring-inset ring-white/[0.08] shadow-[inset_0_2px_10px_rgba(0,0,0,0.6)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,177,177,0.12),transparent_72%)]"
      />
      <img
        src={item.image}
        alt=""
        loading="lazy"
        className="relative z-0 h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(7,9,13,0.65)_100%)]"
      />
      <span className="absolute left-1.5 top-1.5 z-20 rounded border border-white/10 bg-[#0B0D12]/80 px-1.5 py-0.5 font-mono text-[10px] text-[#00B1B1] backdrop-blur-sm">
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
            {/* Hero image header */}
            <div className="relative h-[220px] w-full shrink-0 overflow-hidden bg-[#0B0D12] sm:h-[320px]">
              <img
                src={item.image}
                alt={item.name}
                className="h-full w-full object-contain object-center"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#11151E] to-transparent" />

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
