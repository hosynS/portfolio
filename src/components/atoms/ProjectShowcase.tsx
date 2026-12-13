import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { github } from "../../assets";
import { SpotlightCard } from "./SpotlightCard";

const tagMarkerColors = [
  "text-[#476783]",
  "text-[#65547D]",
  "text-[#386861]",
  "text-[#7A5A48]",
];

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

export const ShowcaseCard = React.forwardRef<
  HTMLDivElement,
  {
    item: TShowcaseItem;
    onOpenModal: (item: TShowcaseItem) => void;
  }
>(({ item, onOpenModal }, ref) => {
  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <SpotlightCard
        spotlightColor="rgba(17, 17, 17, 0.06)"
        className="group flex h-full flex-col justify-between border-[#6B6866] bg-[#C7C1BE] p-5 text-[#292725] shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-all duration-300 hover:border-[#292725]"
      >
        <div className="flex h-full flex-col justify-between">
          <div className="flex flex-col">
            {/* Thumbnail */}
            <div className="relative h-[190px] w-full overflow-hidden rounded-xl bg-[#090909]">
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Hover action overlay */}
              <div className="absolute inset-0 flex items-center justify-center gap-4 bg-[#090909]/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
                {item.videoDemoLink && (
                  <a
                    href={item.videoDemoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F1F1] text-[#292725] shadow-md transition-transform duration-200 hover:scale-110"
                    title="Watch Video Demo"
                    aria-label={`Watch video demo for ${item.name}`}
                  >
                    <svg className="h-5 w-5 fill-[#292725]" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </a>
                )}
                <a
                  href={item.sourceCodeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#A3A3A3] bg-[#111111] text-[#F1F1F1] shadow-md transition-transform duration-200 hover:scale-110"
                  title="View Source Code"
                  aria-label={`View source code for ${item.name}`}
                >
                  <img
                    src={github}
                    alt=""
                    className="h-5 w-5 object-contain"
                  />
                </a>
              </div>
            </div>

            {/* Icon & Title */}
            <div className="mt-5 flex items-center gap-3">
              {item.icon && (
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#6B6866]"
                  style={{ backgroundColor: item.iconBg || "#111111" }}
                >
                  <img
                    src={item.icon}
                    alt=""
                    className="h-[60%] w-[60%] object-contain"
                  />
                </div>
              )}
              <h3 className="line-clamp-1 font-sans text-[19px] font-bold tracking-tight text-[#292725]">
                {item.name}
              </h3>
            </div>

            {/* Teaser */}
            <p className="mt-3 line-clamp-3 text-[14px] leading-relaxed text-[#292725]">
              {getTeaser(item.description)}
            </p>
          </div>

          <div className="mt-4">
            {/* Tags */}
            <div className="flex flex-wrap items-center gap-1.5">
              {item.tags.map((tag, index) => (
                <span
                  key={tag.name}
                  className={`rounded-full border border-[#6B6866] bg-[#C7C1BE]/35 px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                    tagMarkerColors[index % tagMarkerColors.length]
                  }`}
                >
                  #{tag.name}
                </span>
              ))}
            </div>

            {/* Footer action */}
            <div className="mt-4 flex items-center justify-between border-t border-[#6B6866] pt-3">
              <button
                type="button"
                onClick={() => onOpenModal(item)}
                className="group/btn flex items-center gap-1.5 font-sans text-[13px] font-semibold text-[#292725] transition-colors hover:text-[#5D5854]"
              >
                View Details
                <svg
                  className="h-4 w-4 transform transition-transform group-hover/btn:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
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
        </div>
      </SpotlightCard>
    </motion.div>
  );
});

ShowcaseCard.displayName = "ShowcaseCard";

export const ShowcaseModal: React.FC<{
  item: TShowcaseItem | null;
  onClose: () => void;
}> = ({ item, onClose }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!item) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previousFocusRef.current?.focus();
    };
  }, [item, onClose]);

  return createPortal(
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="showcase-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#090909]/85 backdrop-blur-sm"
          />

          {/* Dialog panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 24 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="relative z-10 flex max-h-[85vh] min-h-0 w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#6B6866] bg-[#F1F1F1] text-[#292725] shadow-2xl"
          >
            {/* Cover Image */}
            <div className="relative flex max-h-[200px] w-full shrink-0 items-center justify-center overflow-hidden bg-[#090909] sm:max-h-[360px]">
              <img
                src={item.image}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full scale-105 select-none object-cover opacity-35 blur-md"
              />
              <img
                src={item.image}
                alt={item.name}
                className="relative z-10 h-auto max-h-[200px] w-full object-contain sm:max-h-[360px]"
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

            {/* Scrollable Body */}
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
                  id="showcase-modal-title"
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
    </AnimatePresence>,
    document.body
  );
};
