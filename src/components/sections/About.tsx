import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

import { services } from "../../constants";
import { fadeIn } from "../../utils/motion";
import { config } from "../../constants/config";
import { styles } from "../../constants/styles";
import { Header } from "../atoms/Header";
import { SpotlightCard } from "../atoms/SpotlightCard";
import { DESKTOP_MOTION_QUERY, gsap } from "../../utils/gsap";
import personal from "../../assets/personal.png";
import type { TService } from "../../types";

const SERVICE_DESCRIPTIONS: Record<string, string> = {
  "Data Engineering":
    "Vectorized ETL/ELT pipelines, dbt marts, and streaming architectures built for reliability at scale.",
  "MLOps Engineering":
    "End-to-end model lifecycle, RAG evaluation telemetry, drift monitoring, and low-latency serving.",
  "FullStack Engineering":
    "Resilient microservices, clean TypeScript interfaces, and automated cloud infrastructure with CI/CD.",
};

const ServiceIcon: React.FC<{ icon: TService["icon"] }> = ({ icon }) => {
  if (icon === "data-engineering") {
    return (
      <svg className="h-5 w-5 text-[#00B1B1]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
      </svg>
    );
  }
  if (icon === "machine-learning") {
    return (
      <svg className="h-5 w-5 text-[#00B1B1]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
      </svg>
    );
  }
  return (
    <svg className="h-5 w-5 text-[#00B1B1]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  );
};

interface IServiceItem {
  index: number;
  title: TService["title"];
  icon: TService["icon"];
}

const ServiceItem: React.FC<IServiceItem> = ({ index, title, icon }) => (
  <motion.div variants={fadeIn("up", "spring", index * 0.1, 0.55)}>
    <SpotlightCard className="h-full p-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#242C3A] bg-[#141922]">
        <ServiceIcon icon={icon} />
      </div>
      <h3 className="mt-4 font-sans text-[18px] font-semibold leading-snug tracking-tight text-[#E6EAF2]">
        {title}
      </h3>
      {SERVICE_DESCRIPTIONS[title] && (
        <p className="mt-2 text-[14px] leading-relaxed text-[#8A94A6]">
          {SERVICE_DESCRIPTIONS[title]}
        </p>
      )}
    </SpotlightCard>
  </motion.div>
);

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

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {services.map((service, index) => (
            <ServiceItem
              key={service.title}
              index={index}
              title={service.title}
              icon={service.icon}
            />
          ))}
        </div>
      </div>
    </motion.section>
  );
};

export default About;
