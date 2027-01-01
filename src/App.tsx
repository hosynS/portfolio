import { BrowserRouter } from "react-router-dom";
import { ReactLenis, useLenis } from "lenis/react";
import { useEffect, useRef } from "react";

import {
  About,
  Contact,
  Experience,
  Hero,
  Navbar,
  Tech,
  StarsCanvas,
} from "./components";
import CursorEffect from "./components/atoms/CursorEffect";
import ErrorBoundary from "./components/atoms/ErrorBoundary";
import { config } from "./constants/config";
import { ScrollTrigger } from "./utils/gsap";

const ScrollSyncAndProgress = () => {
  const progressRef = useRef<HTMLDivElement>(null);

  useLenis(({ progress }) => {
    ScrollTrigger.update();
    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${progress})`;
    }
  });

  useEffect(() => {
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 200);

    return () => {
      window.clearTimeout(refreshTimer);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 h-[2px] w-full bg-white/40"
    >
      <div
        ref={progressRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#F38C2B] via-[#E7D7BA] to-[#F38C2B]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
};

const PortfolioShell = () => (
  <ReactLenis
    root
    options={{ autoRaf: true, anchors: true, allowNestedScroll: true }}
  >
    <ScrollSyncAndProgress />
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <CursorEffect />
      <div className="relative z-0 overflow-x-clip bg-[#1B274A] text-[#E7D7BA]">
        <div className="bg-[#1B274A] bg-[radial-gradient(ellipse_at_top,rgba(243,140,43,0.12),transparent_65%)]">
          <Navbar />
          <Hero />
        </div>
        <About />
        <Tech />
        <Experience />
        <div className="relative z-0 bg-[#141E3B]">
          <Contact />
          <StarsCanvas />
        </div>
      </div>
    </BrowserRouter>
  </ReactLenis>
);

const App = () => {
  useEffect(() => {
    if (document.title !== config.html.title) {
      document.title = config.html.title;
    }
  }, []);

  return (
    <ErrorBoundary>
      <PortfolioShell />
    </ErrorBoundary>
  );
};

export default App;
