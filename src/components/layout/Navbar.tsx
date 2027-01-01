import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import { styles } from "../../constants/styles";
import { navLinks } from "../../constants";
import { logo, menu, close } from "../../assets";
import { config } from "../../constants/config";

const Navbar = () => {
  const [active, setActive] = useState<string>("");
  const [toggle, setToggle] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      if (scrollTop > 100) {
        setScrolled(true);
      } else {
        setScrolled(false);
        setActive("");
      }

      const sections = document.querySelectorAll("section[id]");
      sections.forEach((current) => {
        const sectionId = current.getAttribute("id");
        if (!sectionId) return;
        const sectionHeight = (current as HTMLElement).offsetHeight;
        const sectionTop =
          current.getBoundingClientRect().top - sectionHeight * 0.2;

        if (sectionTop < 0 && sectionTop + sectionHeight > 0) {
          setActive(sectionId);
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!toggle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setToggle(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  return (
    <nav
      className={`${
        styles.paddingX
      } fixed top-0 z-20 flex w-full items-center py-4 transition-colors duration-300 ${
        scrolled
          ? "border-b border-[#FF6B6B]/25 bg-[#010302]/95 shadow-sm backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5"
          onClick={() => {
            window.scrollTo(0, 0);
          }}
        >
          <img src={logo} alt="logo" className="h-12 w-12 object-contain" />
          <p className="flex cursor-pointer text-[18px] font-bold tracking-tight text-[#F5F7F3] transition-colors">
            {config.html.title}
          </p>
        </Link>

        <div className="hidden items-center gap-8 sm:flex">
          <ul className="flex list-none flex-row gap-10">
            {navLinks.map((nav) => {
              const isActive = active === nav.id;
              return (
                <li key={nav.id} className="relative py-1">
                  <a
                    href={`#${nav.id}`}
                    className={`cursor-pointer text-[15px] font-medium transition-colors ${
                      isActive
                        ? "font-semibold text-[#FF6B6B]"
                        : scrolled
                          ? "text-[#858F81] hover:text-[#FF6B6B]"
                          : "text-[#B8C1B4] hover:text-[#FF6B6B]"
                    }`}
                  >
                    {nav.title}
                  </a>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#FF6B6B]"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3 sm:hidden">
          <button
            type="button"
            aria-label={toggle ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={toggle}
            aria-controls="mobile-navigation"
            onClick={() => setToggle(!toggle)}
            className="rounded-md p-1"
          >
            <img
              src={toggle ? close : menu}
              alt=""
              className="h-[26px] w-[26px] object-contain"
            />
          </button>

          <div
            id="mobile-navigation"
            className={`${
              !toggle ? "hidden" : "flex"
            } absolute right-0 top-20 z-10 mx-4 my-2 min-w-[160px] rounded-xl border border-[#FF6B6B]/25 bg-[#060A08] p-6 shadow-xl`}
          >
            <ul className="flex flex-1 list-none flex-col items-start justify-end gap-4">
              {navLinks.map((nav) => (
                <li
                  key={nav.id}
                  className={`cursor-pointer text-[16px] font-medium transition-colors hover:text-[#FF6B6B] ${
                    active === nav.id
                      ? "font-semibold text-[#FF6B6B]"
                      : "text-[#858F81]"
                  }`}
                  onClick={() => {
                    setToggle(false);
                  }}
                >
                  <a href={`#${nav.id}`}>{nav.title}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
