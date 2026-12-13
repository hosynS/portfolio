import { useEffect, useMemo, useRef, useState } from "react";
import { experiences, projects } from "../../constants";
import { github } from "../../assets";
import { Header } from "../atoms/Header";
import { config } from "../../constants/config";
import { styles } from "../../constants/styles";
import { DESKTOP_MOTION_QUERY, gsap } from "../../utils/gsap";
import {
  ShowcaseCard,
  ShowcaseModal,
  type TShowcaseItem,
} from "../atoms/ProjectShowcase";

const Experience = () => {
  const [activeProject, setActiveProject] = useState<TShowcaseItem | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  const allProjects = useMemo(() => [...experiences, ...projects], []);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(DESKTOP_MOTION_QUERY, () => {
      const section = sectionRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!section || !viewport || !track) return;

      const getScrollDistance = () =>
        Math.max(0, track.scrollWidth - viewport.clientWidth);

      gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getScrollDistance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
            if (counterRef.current) {
              const currentIndex = Math.min(
                allProjects.length,
                Math.max(
                  1,
                  Math.round(self.progress * (allProjects.length - 1)) + 1
                )
              );
              counterRef.current.textContent = String(currentIndex).padStart(
                2,
                "0"
              );
            }
          },
        },
      });
    });

    return () => mm.revert();
  }, [allProjects.length]);

  const totalCount = String(allProjects.length).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative z-0 flex w-full flex-col justify-center py-12 md:h-screen md:py-10"
    >
      <div className={`mx-auto w-full max-w-7xl ${styles.paddingX}`}>
        <Header useMotion={false} {...config.sections.experience} />

        {config.sections.experience.content && (
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#C7C1BE] sm:text-[16px]">
            {config.sections.experience.content}
          </p>
        )}

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <a
            href="https://github.com/hosynS"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-[#A3A3A3] bg-[#141414] px-4 py-2 text-[14px] text-[#C7C1BE] transition-colors hover:border-[#F1F1F1] hover:text-[#F1F1F1]"
          >
            <img src={github} alt="GitHub" className="h-4 w-4 object-contain" />
            GitHub Profile →
          </a>

          {/* Desktop horizontal scroll progress indicator */}
          <div className="hidden items-center gap-4 md:flex">
            <span className="font-mono text-xs tracking-wider text-[#A3A3A3]">
              <span ref={counterRef} className="font-semibold text-[#F1F1F1]">
                01
              </span>{" "}
              / {totalCount}
            </span>
            <div className="h-[3px] w-36 overflow-hidden rounded-full bg-[#6B6866]">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-gradient-to-r from-[#C7C1BE] to-[#F1F1F1]"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#A3A3A3]">
              Scroll →
            </span>
          </div>

          {/* Mobile swipe hint */}
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#A3A3A3] md:hidden">
            Swipe →
          </span>
        </div>
      </div>

      {/* Horizontal track: pinned & scrubbed on desktop, native touch-swipe on mobile */}
      <div
        ref={viewportRef}
        className="mt-6 w-full overflow-x-auto snap-x snap-mandatory md:overflow-hidden"
      >
        <div
          ref={trackRef}
          className="flex w-max gap-6 px-6 pb-4 sm:px-16 lg:gap-8"
        >
          {allProjects.map((project) => (
            <div
              key={project.name}
              className="w-[82vw] max-w-[360px] shrink-0 snap-center sm:w-[370px] lg:w-[410px]"
            >
              <ShowcaseCard item={project} onOpenModal={setActiveProject} />
            </div>
          ))}
        </div>
      </div>

      <ShowcaseModal
        item={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
};

export default Experience;
