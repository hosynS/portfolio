import React from "react";
import { motion } from "framer-motion";

import { styles } from "../../constants/styles";
import { textVariant } from "../../utils/motion";

interface IHeader {
  useMotion: boolean;
  p: string;
  h2: string;
  tone?: "auto" | "light";
}

export const Header: React.FC<IHeader> = ({
  useMotion,
  p,
  h2,
  tone = "auto",
}) => {
  const hasTrailingDot = h2.endsWith(".");
  const baseText = hasTrailingDot ? h2.slice(0, -1) : h2;
  const isLightSurface = tone === "light";

  const Content = () => (
    <div className="space-y-1.5">
      <p
        className={`${styles.sectionSubText} ${
          isLightSurface ? "text-[#514D4B]" : "text-[#A3A3A3]"
        }`}
      >
        {p}
      </p>
      <h2 className={`${styles.sectionHeadText} tracking-tight`}>
        <span
          className={isLightSurface ? "text-[#292725]" : "text-[#F1F1F1]"}
        >
          {baseText}
        </span>
        {hasTrailingDot && (
          <span
            className={isLightSurface ? "text-[#514D4B]" : "text-[#C7C1BE]"}
          >
            .
          </span>
        )}
      </h2>
      <div
        className={`h-[2px] w-14 rounded-full ${
          isLightSurface
            ? "bg-gradient-to-r from-[#292725] to-transparent"
            : "bg-gradient-to-r from-[#C7C1BE] to-transparent"
        }`}
      />
    </div>
  );

  return useMotion === true ? (
    <motion.div variants={textVariant()}>
      <Content />
    </motion.div>
  ) : (
    <Content />
  );
};
