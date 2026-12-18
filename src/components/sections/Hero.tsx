import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import { styles } from "../../constants/styles";
import { ComputersCanvas, HeroWave } from "../canvas";
import { config } from "../../constants/config";
import { DESKTOP_MOTION_QUERY, gsap } from "../../utils/gsap";

const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const canvasLayerRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  const headingPrefix = "Hi, I'm ";
  const headingName = config.hero.name;
  const subtitle = config.hero.p.join(" ");
  const [typedHeading, setTypedHeading] = useState("");
  const [typedSubtitle, setTypedSubtitle] = useState("");

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let headingIndex = 0;
    let subtitleIndex = 0;

    const typeSubtitle = () => {
      if (subtitleIndex < subtitle.length) {
        subtitleIndex += 1;
        setTypedSubtitle(subtitle.slice(0, subtitleIndex));
        timer = setTimeout(typeSubtitle, 45);
      }
    };

    const typeHeading = () => {
      if (headingIndex < headingPrefix.length + headingName.length) {
        headingIndex += 1;
        setTypedHeading(`${headingPrefix}${headingName}`.slice(0, headingIndex));
        timer = setTimeout(typeHeading, 75);
        return;
      }

      timer = setTimeout(typeSubtitle, 350);
    };

    typeHeading();

    return () => {
      clearTimeout(timer);
    };
  }, [headingName, subtitle]);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(DESKTOP_MOTION_QUERY, () => {
      if (!sectionRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      if (textLayerRef.current) {
        tl.to(
          textLayerRef.current,
          { y: -80, opacity: 0.15, ease: "none" },
          0
        );
      }

      if (canvasLayerRef.current) {
        tl.to(
          canvasLayerRef.current,
          { y: 45, scale: 0.92, opacity: 0.35, ease: "none" },
          0
        );
      }

      if (scrollHintRef.current) {
        tl.to(
          scrollHintRef.current,
          { y: 20, opacity: 0, ease: "none" },
          0
        );
      }
    });

    return () => mm.revert();
  }, []);

  const typedPrefix = typedHeading.slice(0, headingPrefix.length);
  const typedName = typedHeading.slice(headingPrefix.length);
  const headingComplete =
    typedHeading.length === headingPrefix.length + headingName.length;

  return (
    <section
      ref={sectionRef}
      className="relative mx-auto h-screen w-full overflow-hidden bg-[#141922]"
    >
      {/* z-0 · generative dot-matrix wave background.
          Kept low-opacity so it reads as ambient texture and leaves the
          headline, tagline and 3D computer as the clear focal points. */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 opacity-50">
          <HeroWave />
        </div>
        {/* soft top glow matching the page background treatment */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at top, rgba(230,234,242,0.06), transparent 65%)",
          }}
        />
        {/* z-1 · vignette blending the grid into the charcoal page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, #141922 0%, rgba(20,25,34,0) 22%, rgba(20,25,34,0) 78%, #141922 100%)",
          }}
        />
      </div>

      <div
        ref={textLayerRef}
        className={`pointer-events-none absolute inset-0 top-[120px] z-10 mx-auto max-w-7xl ${styles.paddingX} flex flex-row items-start gap-5`}
      >
        <div className="mt-5 flex flex-col items-center justify-center">
          <div
            className="h-4 w-4 rounded-full bg-[#E6EAF2] shadow-[0_0_12px_rgba(230,234,242,0.45)]"
          />
          <div className="violet-gradient h-40 w-[2px] sm:h-80" />
        </div>

        <div className="max-w-none">
          <h1
            aria-live="polite"
            className={`${styles.heroHeadText} tracking-tight text-[#E6EAF2]`}
          >
            {typedPrefix}
            <span
              className="bg-gradient-to-r from-[#E6EAF2] via-[#6E6EB0] to-[#E6EAF2] bg-clip-text text-transparent"
            >
              {typedName}
            </span>
            {!headingComplete && (
              <span
                className="ml-2 inline-block h-[0.9em] w-[0.12em] animate-pulse align-[-0.08em] bg-[#B4BCCB]"
              />
            )}
          </h1>
          <p
            aria-live="polite"
            className={`${styles.heroSubText} mt-4 max-w-none whitespace-nowrap font-medium leading-relaxed tracking-wide !text-[clamp(0.77rem,2.55vw,2rem)] text-[#B4BCCB]`}
          >
            {typedSubtitle}
          </p>
        </div>
      </div>

      {/* z-[1] · 3D computer sitting above the wave background */}
      <div ref={canvasLayerRef} className="absolute inset-0 z-[1] h-full w-full">
        <ComputersCanvas />
      </div>

      {/* Blend the canvas into the charcoal hero background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-32 bg-gradient-to-t from-[#141922] via-[#141922]/60 to-transparent"
      />

      <div
        ref={scrollHintRef}
        className="absolute bottom-10 z-10 flex w-full items-center justify-center"
      >
        <a href="#about" aria-label="Scroll to About section">
          <div
            className="flex h-[64px] w-[35px] items-start justify-center rounded-3xl border-2 border-[#8A94A6] p-2 transition-colors hover:border-[#E6EAF2]"
          >
            <motion.div
              animate={{
                y: [0, 24, 0],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatType: "loop",
              }}
              className="mb-1 h-3 w-3 rounded-full bg-[#E6EAF2]"
            />
          </div>
        </a>
      </div>
    </section>
  );
};

export default Hero;
