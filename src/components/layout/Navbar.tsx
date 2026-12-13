import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { styles } from "../../constants/styles";
import { navLinks } from "../../constants";
import { logo, menu, close } from "../../assets";
import { config } from "../../constants/config";

const Navbar = () => {
  const [active, setActive] = useState<string | null>();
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
    };

    window.addEventListener("scroll", handleScroll);

    const navbarHighlighter = () => {
      const sections = document.querySelectorAll("section[id]");

      sections.forEach((current) => {
        const sectionId = current.getAttribute("id");
        // @ts-ignore
        const sectionHeight = current.offsetHeight;
        const sectionTop =
          current.getBoundingClientRect().top - sectionHeight * 0.2;

        if (sectionTop < 0 && sectionTop + sectionHeight > 0) {
          setActive(sectionId);
        }
      });
    };

    window.addEventListener("scroll", navbarHighlighter);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("scroll", navbarHighlighter);
    };
  }, []);

  return (
    <nav
      className={`${
        styles.paddingX
      } fixed top-0 z-20 flex w-full items-center py-4 transition-colors duration-300 ${
        scrolled
          ? "border-b border-[#6B6866] bg-[#F1F1F1]/95 shadow-sm backdrop-blur-md"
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
          <p
            className={`flex cursor-pointer text-[18px] font-bold tracking-tight transition-colors ${
              scrolled ? "text-[#111111]" : "text-[#F1F1F1]"
            }`}
          >
            {config.html.title}
          </p>
        </Link>

        <div className="hidden items-center gap-8 sm:flex">
          <ul className="flex list-none flex-row gap-10">
            {navLinks.map((nav) => {
              const isActive = active === nav.id;
              return (
                <li
                  key={nav.id}
                  className={`cursor-pointer text-[16px] font-medium transition-colors ${
                    scrolled
                      ? isActive
                        ? "font-semibold text-[#111111]"
                        : "text-[#514D4B] hover:text-[#111111]"
                      : isActive
                        ? "font-semibold text-[#F1F1F1]"
                        : "text-[#C7C1BE] hover:text-[#F1F1F1]"
                  }`}
                >
                  <a href={`#${nav.id}`}>{nav.title}</a>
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
              className={`h-[26px] w-[26px] object-contain ${
                scrolled ? "invert" : ""
              }`}
            />
          </button>

          <div
            id="mobile-navigation"
            className={`${
              !toggle ? "hidden" : "flex"
            } absolute right-0 top-20 z-10 mx-4 my-2 min-w-[160px] rounded-xl border border-[#6B6866] bg-[#F1F1F1] p-6 shadow-xl`}
          >
            <ul className="flex flex-1 list-none flex-col items-start justify-end gap-4">
              {navLinks.map((nav) => (
                <li
                  key={nav.id}
                  className={`cursor-pointer text-[16px] font-medium ${
                    active === nav.id
                      ? "font-semibold text-[#111111]"
                      : "text-[#514D4B]"
                  }`}
                  onClick={() => {
                    setToggle(!toggle);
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
