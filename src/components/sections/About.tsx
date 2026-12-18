import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

import { services } from "../../constants";
import { fadeIn } from "../../utils/motion";
import { config } from "../../constants/config";
import { styles } from "../../constants/styles";
import { Header } from "../atoms/Header";
import { DESKTOP_MOTION_QUERY, gsap } from "../../utils/gsap";
import personal from "../../assets/personal.png";
import type { TService } from "../../types";

interface IServiceCard {
  index: number;
  title: TService["title"];
  icon: TService["icon"];
}

const serviceMeta: Record<TService["icon"], { subtitle: string; icon: React.ReactNode }> = {
  "data-engineering": {
    subtitle: "Pipelines, ETL & Streaming",
    icon: (
      <svg className="h-full w-full" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <ellipse cx="12" cy="5.5" rx="7" ry="2.5" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M5 5.5v5c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5v-5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M5 10.5v5c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5v-5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeOpacity="0.65"
        />
        <circle cx="17.5" cy="18.5" r="2.5" fill="#141922" stroke="#00B1B1" strokeWidth="1.6" />
      </svg>
    ),
  },
  "machine-learning": {
    subtitle: "RAG, LLMs & Predictive Models",
    icon: (
      <svg className="h-full w-full" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6 7.5 12 5l6 2.5M6 16.5 12 19l6-2.5M6 7.5v9M18 7.5v9M6 7.5l12 9M18 7.5l-12 9"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeOpacity="0.5"
        />
        <circle cx="12" cy="5" r="2" fill="#141922" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="6" cy="7.5" r="2" fill="#141922" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="18" cy="7.5" r="2" fill="#141922" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="6" cy="16.5" r="2" fill="#141922" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="18" cy="16.5" r="2" fill="#141922" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="12" r="2.2" fill="#141922" stroke="#00B1B1" strokeWidth="1.7" />
        <circle cx="12" cy="19" r="2" fill="#141922" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  backend: {
    subtitle: "APIs, Services & Databases",
    icon: (
      <svg className="h-full w-full" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="4" width="17" height="6.5" rx="1.8" stroke="currentColor" strokeWidth="1.6" />
        <rect x="3.5" y="13.5" width="17" height="6.5" rx="1.8" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="7" cy="7.25" r="1" fill="#00B1B1" />
        <circle cx="7" cy="16.75" r="1" fill="#00B1B1" />
        <path
          d="M10.5 7.25h6.5M10.5 16.75h6.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  devops: {
    subtitle: "Containers, Cloud & CI/CD",
    icon: (
      <svg className="h-full w-full" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.5 19.5 7.8v8.4L12 20.5l-7.5-4.3V7.8L12 3.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12 12 19.5 7.8M12 12v8.5M12 12 4.5 7.8"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeOpacity="0.55"
        />
        <circle cx="12" cy="12" r="2" fill="#141922" stroke="#00B1B1" strokeWidth="1.6" />
      </svg>
    ),
  },
};

const ServiceItem: React.FC<IServiceCard> = ({ index, title, icon }) => {
  const meta = serviceMeta[icon];

  return (
    <motion.div
      variants={fadeIn("up", "spring", index * 0.1, 0.55)}
      className="group relative flex w-full flex-col justify-between rounded-2xl border border-[#8A94A6]/20 bg-[#1A212C]/55 p-6 text-left backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#00B1B1]/45 hover:bg-[#1A212C]/90 hover:shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
    >
      <div className="flex items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#8A94A6]/25 bg-[#141922] p-2.5 text-[#E6EAF2] transition-colors duration-300 group-hover:border-[#00B1B1]/45 group-hover:text-[#00B1B1]">
          {meta.icon}
        </span>
        <span className="font-mono text-[11px] font-medium tracking-widest text-[#8A94A6]/60 transition-colors duration-300 group-hover:text-[#00B1B1]/80">
          0{index + 1}
        </span>
      </div>

      <div className="mt-5">
        <h3 className="font-sans text-[17px] font-semibold leading-snug tracking-tight text-[#E6EAF2]">
          {title}
        </h3>
        <p className="mt-1.5 font-mono text-[12px] leading-relaxed text-[#8A94A6]">
          {meta.subtitle}
        </p>
      </div>
    </motion.div>
  );
};

const About = () => {
  const bioRowRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(DESKTOP_MOTION_QUERY, () => {
      if (!bioRowRef.current || !portraitRef.current) return;

      gsap.fromTo(
        portraitRef.current,
        { y: 28 },
        {
          y: -22,
          ease: "none",
          scrollTrigger: {
            trigger: bioRowRef.current,
            start: "top 85%",
            end: "bottom 20%",
            scrub: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <motion.section
      id="about"
      initial={false}
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className="relative z-0 w-full bg-[#151A23] text-[#E6EAF2]"
    >
      <div className={`${styles.padding} mx-auto max-w-7xl`}>
        <span className="hash-span">&nbsp;</span>

        <Header useMotion={true} {...config.sections.about} />

        <div
          ref={bioRowRef}
          className="mt-8 flex flex-col items-center gap-10 md:flex-row"
        >
          <div
            ref={portraitRef}
            className="-ml-6 flex-shrink-0 self-start md:ml-0 md:self-auto"
          >
            <div className="rounded-full border-2 border-[#242C3A] bg-[#E6EAF2] p-1 shadow-[0_20px_50px_rgba(17,17,17,0.16)]">
              <img
                src={personal}
                alt="Hussain"
                className="h-[200px] w-[200px] rounded-full object-cover md:h-[250px] md:w-[250px]"
              />
            </div>
          </div>

          <motion.p
            variants={fadeIn("", "", 0.1, 1)}
            className="max-w-3xl text-[17px] font-medium leading-[30px] text-[#E6EAF2] sm:text-[18px]"
          >
            {config.sections.about.content}
          </motion.p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => (
            <ServiceItem key={service.title} index={index} {...service} />
          ))}
        </div>
      </div>
    </motion.section>
  );
};

export default About;
