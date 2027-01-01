import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import emailjs from "@emailjs/browser";

import { EarthCanvas } from "../canvas";
import { SectionWrapper } from "../../hoc";
import { slideIn } from "../../utils/motion";
import { config } from "../../constants/config";
import { Header } from "../atoms/Header";
import { DESKTOP_MOTION_QUERY, gsap } from "../../utils/gsap";

const INITIAL_STATE = Object.fromEntries(
  Object.keys(config.contact.form).map((input) => [input, ""])
);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COOLDOWN_MS = 30_000;
const MAX_LENGTHS: Record<string, number> = {
  name: 100,
  email: 150,
  message: 2000,
};

const emailjsConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  accessToken: import.meta.env.VITE_EMAILJS_ACCESS_TOKEN,
};

const Contact = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const earthWrapRef = useRef<HTMLDivElement>(null);
  const lastSentAtRef = useRef<number>(0);
  const [form, setForm] = useState(INITIAL_STATE);
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(DESKTOP_MOTION_QUERY, () => {
      if (!earthWrapRef.current) return;

      gsap.fromTo(
        earthWrapRef.current,
        { scale: 0.86, y: 30 },
        {
          scale: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: earthWrapRef.current,
            start: "top 88%",
            end: "top 30%",
            scrub: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(config.html.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${config.html.email}`;
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | undefined
  ) => {
    if (e === undefined) return;
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (status) setStatus(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement> | undefined) => {
    if (e === undefined || loading) return;
    e.preventDefault();
    setStatus(null);

    if (honeypot.trim() !== "") {
      setStatus({
        type: "success",
        message: "Message sent. I will get back to you soon.",
      });
      setForm(INITIAL_STATE);
      return;
    }

    if (
      lastSentAtRef.current > 0 &&
      Date.now() - lastSentAtRef.current < COOLDOWN_MS
    ) {
      setStatus({
        type: "error",
        message: "Please wait a moment before sending another message.",
      });
      return;
    }

    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (!name || !email || !message) {
      setStatus({
        type: "error",
        message: "Please fill in your name, email, and message.",
      });
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    if (
      !emailjsConfig.serviceId ||
      !emailjsConfig.templateId ||
      !emailjsConfig.accessToken
    ) {
      setStatus({
        type: "error",
        message: `Contact form is unavailable right now. You can reach me directly at ${config.html.email}.`,
      });
      return;
    }

    setLoading(true);

    emailjs
      .send(
        emailjsConfig.serviceId,
        emailjsConfig.templateId,
        {
          form_name: name,
          to_name: config.html.fullName,
          from_email: email,
          reply_to: email,
          to_email: config.html.email,
          message,
        },
        emailjsConfig.accessToken
      )
      .then(
        () => {
          lastSentAtRef.current = Date.now();
          setLoading(false);
          setStatus({
            type: "success",
            message: "Message sent. I will get back to you soon.",
          });
          setForm(INITIAL_STATE);
        },
        (error: { status?: number; text?: string } | unknown) => {
          if (import.meta.env.DEV) {
            console.error("EmailJS send failed:", error);
          }
          const errObj = error as { status?: number; text?: string } | undefined;
          const detail =
            import.meta.env.DEV && (errObj?.status || errObj?.text)
              ? ` (${errObj.status ?? ""} ${errObj.text ?? ""})`.trim()
              : "";
          setLoading(false);
          setStatus({
            type: "error",
            message: `Could not send right now${detail}. You can reach me directly at ${config.html.email}.`,
          });
        }
      );
  };

  return (
    <div className="-my-10 mt-0 flex flex-col gap-0 overflow-hidden sm:my-0 xl:mt-12 xl:flex-row xl:gap-10">
      <motion.div
        variants={slideIn("left", "tween", 0.2, 1)}
        className="max-w-full flex-1 rounded-2xl border border-[#1A241E] bg-[#060A08] p-5 text-[#F5F7F3] shadow-2xl sm:p-8"
      >
        <Header useMotion={false} {...config.contact} />

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href="https://www.linkedin.com/in/hosyn/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#1A241E] bg-[#0B110E] transition-all duration-300 hover:scale-105 hover:border-[#C7FC63] hover:bg-[#101814]"
            aria-label="LinkedIn"
            title="LinkedIn"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="#C7FC63"
              viewBox="0 0 16 16"
            >
              <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zM4.943 13.394V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z" />
            </svg>
          </a>

          <a
            href="https://discord.com/users/1208099151389138947"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#1A241E] bg-[#0B110E] transition-all duration-300 hover:scale-105 hover:border-[#C7FC63] hover:bg-[#101814]"
            aria-label="Discord"
            title="Discord"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="#C7FC63"
              viewBox="0 0 16 16"
            >
              <path d="M13.545 2.907a13.227 13.227 0 0 0-3.257-1.015.05.05 0 0 0-.052.025c-.14.249-.297.575-.406.833a12.19 12.19 0 0 0-3.658 0 8.958 8.958 0 0 0-.412-.833.051.051 0 0 0-.052-.025 13.236 13.236 0 0 0-3.257 1.015.041.041 0 0 0-.019.019C.533 5.78-.32 8.595.099 11.375a.06.06 0 0 0 .022.037 13.312 13.312 0 0 0 3.995 2.03.05.05 0 0 0 .056-.019c.308-.42.582-.863.818-1.329a.051.051 0 0 0-.01-.059.051.051 0 0 0-.017-.011 8.325 8.325 0 0 1-1.248-.595.05.05 0 0 1-.005-.084.034.034 0 0 1 .01-.007c.084-.063.168-.129.248-.195a.05.05 0 0 1 .052-.007c2.619 1.196 5.456 1.196 8.044 0a.05.05 0 0 1 .053.006c.08.066.164.132.248.195a.05.05 0 0 1-.004.084 8.203 8.203 0 0 1-1.249.594.05.05 0 0 0-.027.065c.236.465.51.908.817 1.328a.05.05 0 0 0 .056.02 13.3 13.3 0 0 0 4.001-2.03.05.05 0 0 0 .021-.037c.5-3.177-.838-5.967-2.548-8.45a.041.041 0 0 0-.019-.02m-8.198 6.06c-.789 0-1.438-.724-1.438-1.612s.637-1.612 1.438-1.612c.806 0 1.45.73 1.438 1.612 0 .888-.637 1.612-1.438 1.612m5.316 0c-.789 0-1.438-.724-1.438-1.612s.637-1.612 1.438-1.612c.806 0 1.45.73 1.438 1.612 0 .888-.632 1.612-1.438 1.612" />
            </svg>
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="flex h-11 items-center gap-2 rounded-xl border border-[#1A241E] bg-[#0B110E] px-3.5 font-mono text-xs text-[#B8C1B4] transition-all duration-200 hover:border-[#C7FC63] hover:text-[#F5F7F3]"
          >
            <span>{copiedEmail ? "Copied!" : config.html.email}</span>
            <svg
              className="h-3.5 w-3.5 text-[#C7FC63]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              {copiedEmail ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 13l4 4L19 7" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              )}
            </svg>
          </button>
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-6"
        >
          <input
            type="text"
            name="website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          {Object.keys(config.contact.form).map((input) => {
            const { span, placeholder } =
              config.contact.form[input as keyof typeof config.contact.form];
            const Component = input === "message" ? "textarea" : "input";

            return (
              <label key={input} className="flex flex-col">
                <span className="mb-2.5 text-sm font-semibold text-[#F5F7F3]">
                  {span}
                </span>
                <Component
                  required
                  type={input === "email" ? "email" : "text"}
                  name={input}
                  value={form[`${input}`]}
                  onChange={handleChange}
                  placeholder={placeholder}
                  maxLength={MAX_LENGTHS[input]}
                  className="rounded-lg border border-[#1A241E] bg-[#0B110E] px-5 py-3.5 font-medium text-[#F5F7F3] placeholder:text-[#646E60] outline-none transition-colors focus:border-[#C7FC63] focus:ring-2 focus:ring-[#C7FC63]/20"
                  {...(input === "message" && { rows: 6 })}
                />
              </label>
            );
          })}

          <AnimatePresence>
            {status && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                role={status.type === "error" ? "alert" : "status"}
                className={`rounded-xl border px-4 py-3 text-sm ${
                  status.type === "success"
                    ? "border-[#C7FC63]/45 bg-[#C7FC63]/10 text-[#F5F7F3]"
                    : "border-rose-400/40 bg-rose-500/10 text-rose-200"
                }`}
              >
                <p>{status.message}</p>
                {status.type === "error" && (
                  <a
                    href={`mailto:${config.html.email}?subject=${encodeURIComponent(
                      `Portfolio Contact from ${form.name.trim() || "Visitor"}`
                    )}&body=${encodeURIComponent(
                      `${form.message.trim()}\n\nFrom: ${form.name.trim()} (${form.email.trim()})`
                    )}`}
                    className="mt-2 inline-block font-semibold text-[#C7FC63] underline underline-offset-4 hover:text-[#D5FD85]"
                  >
                    Open in email app instead →
                  </a>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="w-fit rounded-xl bg-[#C7FC63] px-8 py-3 font-bold text-[#010302] shadow-md outline-none transition-colors hover:bg-[#D5FD85] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </form>
      </motion.div>

      <div
        ref={earthWrapRef}
        className="flex h-[280px] w-full items-center justify-center overflow-hidden sm:h-[350px] md:h-[420px] xl:h-auto xl:flex-1"
      >
        <EarthCanvas />
      </div>
    </div>
  );
};

export default SectionWrapper(Contact, "contact");
