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

const serviceIcons: Record<TService["icon"], React.ReactNode> = {
  "machine-learning": (
    <svg
      className="h-full w-full"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m7 7 5 5m5-5-5 5m-5 5 5-5m5 5-5-5" />
      <circle cx="7" cy="7" r="2.25" />
      <circle cx="17" cy="7" r="2.25" />
      <circle cx="7" cy="17" r="2.25" />
      <circle cx="17" cy="17" r="2.25" />
      <circle cx="12" cy="12" r="2.25" />
    </svg>
  ),
  devops: (
    <svg
      className="h-full w-full"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 18h10a4 4 0 0 0 .4-7.98A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9Z" />
      <path d="M12 12v8m-3-3 3 3 3-3" />
    </svg>
  ),
  "data-engineering": (
    <svg
      className="h-full w-full"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <ellipse cx="9" cy="5" rx="6" ry="2.5" />
      <path d="M3 5v10c0 1.38 2.69 2.5 6 2.5M15 5v4" />
      <path d="M3 10c0 1.38 2.69 2.5 6 2.5" />
      <rect x="13" y="12" width="8" height="8" rx="1.5" />
      <path d="M15.5 15h3m-3 2.5h3" />
    </svg>
  ),
  backend: (
    <svg
      className="h-full w-full"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="7" rx="2" />
      <rect x="3" y="13" width="18" height="7" rx="2" />
      <path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6" />
    </svg>
  ),
};

const ServiceItem: React.FC<IServiceCard> = ({ index, title, icon }) => (
  <motion.div
    variants={fadeIn("up", "spring", index * 0.12, 0.6)}
    className="group flex min-h-[150px] w-full flex-col items-center justify-center gap-5 px-2 py-4 text-center"
  >
    <span className="flex h-12 w-12 items-center justify-center text-[#292725] transition-transform duration-300 group-hover:scale-110">
      {serviceIcons[icon]}
    </span>
    <h3 className="min-h-12 max-w-[13rem] font-sans text-[17px] font-semibold leading-snug tracking-tight text-[#292725]">
      {title}
    </h3>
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
      className="relative z-0 w-full bg-[#C7C1BE] text-[#292725]"
    >
      <div className={`${styles.padding} mx-auto max-w-7xl`}>
        <span className="hash-span">&nbsp;</span>

        <Header useMotion={true} tone="light" {...config.sections.about} />

        <div
          ref={bioRowRef}
          className="mt-8 flex flex-col items-center gap-10 md:flex-row"
        >
          <div
            ref={portraitRef}
            className="-ml-6 flex-shrink-0 self-start md:ml-0 md:self-auto"
          >
            <div className="rounded-full border-2 border-[#6B6866] bg-[#F1F1F1] p-1 shadow-[0_20px_50px_rgba(17,17,17,0.16)]">
              <img
                src={personal}
                alt="Hussain"
                className="h-[200px] w-[200px] rounded-full object-cover md:h-[250px] md:w-[250px]"
              />
            </div>
          </div>

          <motion.p
            variants={fadeIn("", "", 0.1, 1)}
            className="max-w-3xl text-[17px] font-medium leading-[30px] text-[#292725] sm:text-[18px]"
          >
            {config.sections.about.content}
          </motion.p>
        </div>

        <div className="mt-16 grid grid-cols-2 justify-items-center gap-x-6 gap-y-8 sm:grid-cols-4 sm:gap-x-8">
          {services.map((service, index) => (
            <ServiceItem key={service.title} index={index} {...service} />
          ))}
        </div>
      </div>
    </motion.section>
  );
};

export default About;
