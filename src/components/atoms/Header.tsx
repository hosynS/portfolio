import React from "react";
import { motion } from "framer-motion";

import { styles } from "../../constants/styles";
import { textVariant } from "../../utils/motion";

interface IHeader {
  useMotion: boolean;
  p: string;
  h2: string;
}

export const Header: React.FC<IHeader> = ({ useMotion, p, h2 }) => {
  const hasTrailingDot = h2.endsWith(".");
  const baseText = hasTrailingDot ? h2.slice(0, -1) : h2;

  const Content = () => (
    <div className="space-y-1.5">
      <p className={`${styles.sectionSubText} text-[#A8977B]`}>{p}</p>
      <h2 className={`${styles.sectionHeadText} tracking-tight`}>
        <span className="text-[#E7D7BA]">{baseText}</span>
        {hasTrailingDot && <span className="text-[#F38C2B]">.</span>}
      </h2>
      <div className="h-[2px] w-14 rounded-full bg-gradient-to-r from-[#F38C2B] to-transparent" />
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
