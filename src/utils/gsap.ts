import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const DESKTOP_MOTION_QUERY =
  "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

export const REDUCED_MOTION_SAFE_QUERY =
  "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger };
