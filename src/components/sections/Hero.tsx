import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

import { styles } from "../../constants/styles";
import { ComputersCanvas, HeroWave } from "../canvas";
import { config } from "../../constants/config";
import { DESKTOP_MOTION_QUERY, gsap } from "../../utils/gsap";
import { BlurText, Magnetic } from "../atoms/ReactBits";

const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const canvasLayerRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  const subtitle = config.hero.p.join(" ");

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

  return (
    <section
      ref={sectionRef}
      className="relative mx-auto h-screen w-full overflow-hidden bg-[#141922]"
    >
      {/* z-0 · generative dot-matrix wave background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 opacity-50">
          <HeroWave />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at top, rgba(230,234,242,0.06), transparent 65%)",
          }}
        />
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
        className={`pointer-events-none absolute inset-0 top-[115px] z-10 mx-auto max-w-7xl ${styles.paddingX} flex flex-row items-start gap-5`}
      >
        <div className="mt-5 flex flex-col items-center justify-center">
          <div className="h-4 w-4 rounded-full bg-[#E6EAF2] shadow-[0_0_12px_rgba(230,234,242,0.45)]" />
          <div className="violet-gradient h-40 w-[2px] sm:h-80" />
        </div>

        <div className="max-w-none">
          <h1 className={`${styles.heroHeadText} tracking-tight text-[#E6EAF2]`}>
            <BlurText text="Hi, I'm" stepDelay={0.07} />{" "}
            <motion.span
              initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block bg-gradient-to-r from-[#E6EAF2] via-[#00B1B1] to-[#E6EAF2] bg-clip-text text-transparent"
            >
              {config.hero.name}
            </motion.span>
          </h1>

          <p
            className={`${styles.heroSubText} mt-3 max-w-2xl font-medium leading-relaxed tracking-wide !text-[clamp(0.9rem,2.1vw,1.65rem)] text-[#B4BCCB]`}
          >
            <BlurText text={subtitle} delay={0.28} stepDelay={0.035} />
          </p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3"
          >
            <Magnetic>
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-full bg-[#00B1B1] px-5 py-2.5 font-sans text-sm font-semibold text-[#0F1115] shadow-[0_8px_24px_rgba(0,177,177,0.28)] transition-colors hover:bg-[#00C8C8]"
              >
                Explore Projects
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.2}
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                  />
                </svg>
              </a>
            </Magnetic>
            <Magnetic strength={0.16}>
              <a
                href="#contact"
                className="inline-flex items-center rounded-full border border-white/15 bg-[#151A23]/75 px-5 py-2.5 font-sans text-sm font-medium text-[#E6EAF2] backdrop-blur-md transition-colors hover:border-[#00B1B1]/60 hover:text-[#00B1B1]"
              >
                Get in Touch
              </a>
            </Magnetic>
          </motion.div>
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
          <div className="flex h-[64px] w-[35px] items-start justify-center rounded-3xl border-2 border-[#8A94A6] p-2 transition-colors hover:border-[#E6EAF2]">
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
