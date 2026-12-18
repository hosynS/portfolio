import { useEffect, useMemo, useRef, useState } from "react";
import { experiences, projects } from "../../constants";
import { github } from "../../assets";
import { Header } from "../atoms/Header";
import { config } from "../../constants/config";
import { styles } from "../../constants/styles";
import {
  FanCard,
  ListCard,
  ProjectDetail,
  type TShowcaseItem,
} from "../atoms/ProjectShowcase";

const Experience = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const allProjects = useMemo(
    () => [...experiences, ...projects] as TShowcaseItem[],
    []
  );
  const total = allProjects.length;
  const activeProject = activeIndex === null ? null : allProjects[activeIndex];

  // Respect the user's motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Lazy-load VFX: fade the hand in the first time the section is seen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Escape closes the lifted card; lock page scroll while it is open
  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex]);

  const currentIndex = hoveredIndex ?? activeIndex ?? 0;
  const counter = String(currentIndex + 1).padStart(2, "0");
  const totalCount = String(total).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative z-0 flex w-full flex-col justify-center overflow-hidden py-16 md:py-24"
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

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs tracking-wider text-[#A3A3A3]">
              <span className="font-semibold text-[#F1F1F1]">{counter}</span> /{" "}
              {totalCount}
            </span>
            <span className="hidden font-mono text-[11px] uppercase tracking-widest text-[#A3A3A3] md:inline">
              Hover → Click a card
            </span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#A3A3A3] md:hidden">
              Tap a card
            </span>
          </div>
        </div>
      </div>

      {/* The hand — cards fanned on the table, one lifts forward on demand */}
      <div
        className={`relative mt-6 w-full transition-opacity duration-700 ease-out md:mt-8 ${
          revealed ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Desktop: fanned hand */}
        <div className="relative hidden h-[440px] w-full md:block">
          {allProjects.map((project, index) => (
            <FanCard
              key={project.name}
              item={project}
              index={index}
              total={total}
              hovered={hoveredIndex === index}
              dimmed={activeIndex !== null}
              reduceMotion={reduceMotion}
              onHover={(hovered) => setHoveredIndex(hovered ? index : null)}
              onSelect={() => setActiveIndex(index)}
            />
          ))}
        </div>

        {/* Mobile: stacked list */}
        <div className="flex flex-col gap-3 px-6 md:hidden">
          {allProjects.map((project, index) => (
            <ListCard
              key={project.name}
              item={project}
              index={index}
              revealed={revealed}
              onSelect={() => setActiveIndex(index)}
            />
          ))}
        </div>

        {/* Curtain + lifted card */}
        <ProjectDetail
          item={activeProject}
          onClose={() => setActiveIndex(null)}
        />
      </div>
    </section>
  );
};

export default Experience;
