import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { github } from "../../assets";

const tagMarkerColors = [
  "text-[#476783]",
  "text-[#65547D]",
  "text-[#386861]",
  "text-[#7A5A48]",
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

/* ------------------------------------------------------------------ *
 * Fan geometry — every card is centred on the same pivot and tilted
 * around a point below its base, which spreads the tops into an arc
 * exactly like cards held in a hand.
 * ------------------------------------------------------------------ */
const FAN_STEP_DEG = 6.4;

const getFanTransform = (index: number, total: number) => {
  const mid = (total - 1) / 2;
  const offset = index - mid;
  return {
    // each card tilts a little more than its neighbour -> a spread hand
    angle: offset * FAN_STEP_DEG,
    // the centre card sits on top of the stack
    zIndex: Math.round(total - Math.abs(offset)),
  };
};

/* ------------------------------------------------------------------ *
 * The card face — shared by the desktop fan card and the mobile list
 * ------------------------------------------------------------------ */
const CardFace: React.FC<{
  item: TShowcaseItem;
  index: number;
  lifted: boolean;
}> = ({ item, index, lifted }) => (
  <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#6B6866] bg-[#111111] shadow-[0_20px_44px_rgba(0,0,0,0.55)]">
    <img
      src={item.image}
      alt={item.name}
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover opacity-75 saturate-[0.85]"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/85 to-[#090909]/30" />
    <div className="absolute inset-0 bg-gradient-to-b from-[#090909]/45 to-transparent" />

    <span className="absolute left-3 top-3 rounded-full border border-[#F1F1F1]/25 bg-[#090909]/60 px-2 py-0.5 font-mono text-[11px] font-medium text-[#F1F1F1] backdrop-blur-sm">
      {String(index + 1).padStart(2, "0")}
    </span>

    <div className="absolute inset-x-0 bottom-0 p-4">
      {item.icon && (
        <div
          className="mb-2 flex h-8 w-8 items-center justify-center rounded-full border border-[#F1F1F1]/20 backdrop-blur-sm"
          style={{ backgroundColor: item.iconBg || "#111111" }}
        >
          <img src={item.icon} alt="" className="h-[60%] w-[60%] object-contain" />
        </div>
      )}
      <h3 className="font-sans text-[15px] font-bold leading-snug text-[#F1F1F1]">
        {item.name}
      </h3>
      <p
        className={`mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#C7C1BE] transition-opacity duration-300 ${
          lifted ? "opacity-100" : "opacity-0"
        }`}
      >
        {getTeaser(item.description)}
      </p>
    </div>
  </div>
);

/* ------------------------------------------------------------------ *
 * Desktop fan card
 * ------------------------------------------------------------------ */
export const FanCard: React.FC<{
  item: TShowcaseItem;
  index: number;
  total: number;
  hovered: boolean;
  dimmed: boolean;
  reduceMotion: boolean;
  onHover: (hovered: boolean) => void;
  onSelect: () => void;
}> = ({ item, index, total, hovered, dimmed, reduceMotion, onHover, onSelect }) => {
  const { angle, zIndex } = getFanTransform(index, total);

  const spring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 220, damping: 24 };

  return (
    <div
      className="absolute bottom-0 left-1/2 -translate-x-1/2"
      style={{ zIndex: hovered ? 200 : zIndex }}
    >
      <motion.button
        type="button"
        onMouseEnter={() => onHover(true)}
        onMouseLeave={() => onHover(false)}
        onFocus={() => onHover(true)}
        onBlur={() => onHover(false)}
        onClick={onSelect}
        aria-label={`View details for ${item.name}`}
        style={{ transformOrigin: "50% 180%" }}
        className="block h-[300px] w-[186px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F1F1] lg:h-[320px] lg:w-[198px]"
        animate={{
          rotate: hovered ? angle * 0.2 : angle,
          y: hovered ? -38 : 0,
          scale: hovered ? 1.07 : 1,
          opacity: dimmed && !hovered ? 0.18 : 1,
        }}
        transition={spring}
      >
        <CardFace item={item} index={index} lifted={hovered} />
      </motion.button>
    </div>
  );
};

/* ------------------------------------------------------------------ *
 * Mobile list card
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
    className="flex w-full items-center gap-4 rounded-2xl border border-[#6B6866] bg-[#C7C1BE] p-3 text-left text-[#292725] shadow-[0_14px_34px_rgba(0,0,0,0.4)] active:scale-[0.99]"
  >
    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#090909]">
      <img
        src={item.image}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover"
      />
    </div>
    <div className="min-w-0 flex-1">
      <p className="font-mono text-[11px] text-[#5D5854]">
        {String(index + 1).padStart(2, "0")}
      </p>
      <h3 className="truncate font-sans text-[15px] font-bold">{item.name}</h3>
      <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-[#5D5854]">
        {getTeaser(item.description)}
      </p>
    </div>
    <svg
      className="h-4 w-4 shrink-0 text-[#5D5854]"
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
 * The lifted / expanded card. Appears in place over the hand while a
 * translucent curtain dims the cards still on the table.
 * ------------------------------------------------------------------ */
export const ProjectDetail: React.FC<{
  item: TShowcaseItem | null;
  onClose: () => void;
}> = ({ item, onClose }) => {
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
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <div className="absolute inset-0 z-30 flex items-center justify-center">
          {/* translucent curtain */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            aria-hidden="true"
            className="absolute inset-0 bg-[#090909]/80 backdrop-blur-md"
          />

          {/* the lifted card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.82, y: 60 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="showcase-detail-title"
            className="relative z-10 mx-4 flex max-h-[78vh] min-h-0 w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#6B6866] bg-[#F1F1F1] text-[#292725] shadow-[0_40px_90px_rgba(0,0,0,0.6)]"
          >
            {/* Cover image */}
            <div className="relative flex max-h-[150px] w-full shrink-0 items-center justify-center overflow-hidden bg-[#090909] sm:max-h-[220px]">
              <img
                src={item.image}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full scale-105 select-none object-cover opacity-35 blur-md"
              />
              <img
                src={item.image}
                alt={item.name}
                className="relative z-10 h-auto max-h-[150px] w-full object-contain sm:max-h-[220px]"
              />
              <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#F1F1F1] via-transparent to-transparent" />

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="absolute right-4 top-4 z-30 rounded-full border border-[#F1F1F1]/60 bg-[#111111]/95 p-2.5 text-[#F1F1F1] transition-all hover:scale-110 hover:bg-[#111111]"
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
                    strokeWidth={2.5}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Scrollable body */}
            <div
              className="custom-scrollbar flex-1 overflow-y-auto p-6"
              data-lenis-prevent
            >
              <div className="flex items-center gap-4">
                {item.icon && (
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#6B6866] shadow-sm"
                    style={{ backgroundColor: item.iconBg || "#111111" }}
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
                  className="font-display text-2xl font-bold text-[#292725]"
                >
                  {item.name}
                </h2>
              </div>

              <div className="mt-5 space-y-2.5 text-[15px] leading-relaxed text-[#292725]">
                {item.description.split("\n").map((line, i) => {
                  const trimmed = line.trim();
                  if (!trimmed) return null;
                  const cleanLine = trimmed.replace(/^[•\-*]\s*/, "");
                  return (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#292725]" />
                      <span>{cleanLine}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {item.tags.map((tag, index) => (
                  <span
                    key={tag.name}
                    className={`rounded-full border border-[#6B6866] bg-[#C7C1BE]/35 px-3 py-1 font-mono text-[12px] font-medium ${
                      tagMarkerColors[index % tagMarkerColors.length]
                    }`}
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#6B6866] bg-[#C7C1BE]/25 p-5">
              {item.videoDemoLink && (
                <a
                  href={item.videoDemoLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl bg-[#111111] px-5 py-2.5 font-sans text-sm font-semibold text-[#F1F1F1] shadow-sm transition-colors hover:bg-[#333333]"
                >
                  <svg className="h-4 w-4 fill-[#F1F1F1]" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Watch Demo
                </a>
              )}
              <a
                href={item.sourceCodeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl border border-[#6B6866] bg-[#F1F1F1] px-5 py-2.5 font-sans text-sm font-semibold text-[#292725] transition-colors hover:bg-[#C7C1BE]/40"
              >
                <img
                  src={github}
                  alt=""
                  className="h-4 w-4 object-contain invert"
                />
                Source Code
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
