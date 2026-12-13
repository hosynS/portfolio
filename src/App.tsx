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
        className="h-full w-full origin-left bg-gradient-to-r from-[#C7C1BE] via-[#F1F1F1] to-[#C7C1BE]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
};

const PortfolioShell = () => {
  return (
    <ReactLenis
      root
      options={{ autoRaf: true, anchors: true, allowNestedScroll: true }}
    >
      <ScrollSyncAndProgress />
      <BrowserRouter>
        <CursorEffect />
        <div className="relative z-0 overflow-x-clip bg-[#090909] text-[#F1F1F1]">
          <div className="bg-[#1A1A1A] bg-[radial-gradient(ellipse_at_top,rgba(241,241,241,0.06),transparent_65%)]">
            <Navbar />
            <Hero />
          </div>
          <About />
          <Tech />
          <Experience />
          <div className="relative z-0">
            <Contact />
            <StarsCanvas />
          </div>
        </div>
      </BrowserRouter>
    </ReactLenis>
  );
};

const App = () => {
  useEffect(() => {
    if (document.title !== config.html.title) {
      document.title = config.html.title;
    }
  }, []);

  return <PortfolioShell />;
};

export default App;
