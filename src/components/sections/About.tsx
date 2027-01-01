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

interface IServiceItem {
  index: number;
  title: TService["title"];
}

const ServiceItem: React.FC<IServiceItem> = ({ index, title }) => (
  <motion.div
    variants={fadeIn("up", "spring", index * 0.08, 0.5)}
    className="group flex flex-col border-t border-[#1A241E] pt-5 text-left transition-colors duration-300 hover:border-[#C7FC63]/60"
  >
    <span className="mb-4 h-[2px] w-7 rounded-full bg-[#1A241E] transition-all duration-300 group-hover:w-12 group-hover:bg-[#C7FC63]" />
    <h3 className="font-sans text-[17px] font-semibold leading-snug tracking-tight text-[#F5F7F3] transition-colors duration-200 group-hover:text-white">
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
      className="relative z-0 w-full bg-[#060A08] text-[#F5F7F3]"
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
            <div className="rounded-full border-2 border-[#1A241E] bg-[#F5F7F3] p-1 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
              <img
                src={personal}
                alt="Hussain"
                className="h-[200px] w-[200px] rounded-full object-cover md:h-[250px] md:w-[250px]"
              />
            </div>
          </div>

          <motion.p
            variants={fadeIn("", "", 0.1, 1)}
            className="max-w-3xl text-[17px] font-medium leading-[30px] text-[#F5F7F3] sm:text-[18px]"
          >
            {config.sections.about.content}
          </motion.p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {services.map((service, index) => (
            <ServiceItem key={service.title} index={index} title={service.title} />
          ))}
        </div>
      </div>
    </motion.section>
  );
};

export default About;
