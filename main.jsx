import { Contact } from "./Contact.jsx";
import Cursor from "./Cursor.jsx";
import Sky from "./Sky.jsx";
import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import BrandMark from "./BrandMark.jsx";
import AnimatedCard from "./AnimatedCard.jsx";
import { THEME_QUERY, readTheme, saveTheme, themeIsLight } from "./theme.js";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Moon,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Monitor,
  Check,
  Menu,
  X,
  ChevronDown,
  ArrowUp,
  GitBranch,
} from "lucide-react";
import projects from "./projects.json";
import { technologies } from "./technologies.js";
import "./style.css";

const github = "https://github.com/Team-2k21-327";
const sections = ["Home", "About", "Skills", "Projects", "Contact"];
function NavigationProgress() {
  const line = useRef(null);
  useLayoutEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.scrollingElement || document.documentElement;
      const range = root.scrollHeight - root.clientHeight;
      const progress = range > 0 ? Math.max(0, Math.min(1, root.scrollTop / range)) : 0;
      line.current?.style.setProperty("--scroll-progress", progress.toString());
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return <div ref={line} className="navigation-progress" aria-hidden="true" />;
}
function TechnologyStack() {
  return (
    <section id="Skills">
      <h2>Technical stack</h2>
      <div className="technology-grid">
        {technologies.map(({name, category, id, path}) => (
          <AnimatedCard key={name} className={"technology-card tech-" + id}>
            <div className="technology-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d={path} fill="currentColor" /></svg></div>
            <div className="technology-copy">
              <h3>{name}</h3>
              <span>{category}</span>
            </div>
          </AnimatedCard>
        ))}
      </div>
    </section>
  );
}
function Github() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .6A11.6 11.6 0 0 0 8.3 23.2c.58.1.79-.25.79-.56v-2.17c-3.24.7-3.92-1.38-3.92-1.38-.53-1.34-1.3-1.7-1.3-1.7-1.06-.73.08-.72.08-.72 1.17.09 1.79 1.21 1.79 1.21 1.04 1.78 2.73 1.27 3.4.97.1-.75.4-1.27.74-1.56-2.59-.3-5.31-1.3-5.31-5.78 0-1.28.45-2.32 1.2-3.14-.12-.3-.52-1.49.11-3.1 0 0 .98-.31 3.21 1.2a11 11 0 0 1 5.83 0c2.22-1.51 3.2-1.2 3.2-1.2.64 1.61.24 2.8.12 3.1a4.5 4.5 0 0 1 1.2 3.14c0 4.5-2.73 5.48-5.33 5.77.42.36.8 1.08.8 2.18v3.18c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .6Z" />
    </svg>
  );
}
function ThemeControl({ mode, light, selectTheme }) {
  const [open, setOpen] = useState(false);
  const control = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    const closeOutside = (e) => {
      if (!control.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);
  const choices = [[Monitor, "system", "System"], [Sun, "light", "Light"], [Moon, "dark", "Dark"]];
  const Current = mode === "system" ? Monitor : light ? Sun : Moon;
  return (
    <div className="theme-control" ref={control} onKeyDown={(e) => {
      if (e.key === "Escape" && open) { setOpen(false); trigger.current?.focus(); }
    }}>
      <button
        ref={trigger}
        className="theme-trigger"
        aria-label={`Theme: ${mode === "system" ? `System (${light ? "light" : "dark"})` : mode}`}
        aria-expanded={open}
        aria-controls={open ? "theme-options" : undefined}
        title="Change color theme"
        onClick={() => setOpen(!open)}
      >
        <Current />
      </button>
      {open && (
        <div className="theme-options" id="theme-options" role="group" aria-label="Color theme">
          {choices.map(([Icon, value, label]) => (
            <button key={value} aria-pressed={mode === value} onClick={() => {
              selectTheme(value);
              setOpen(false);
              trigger.current?.focus();
            }}>
              <Icon size={16} />
              <span>{label}</span>
              {mode === value && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
function Header({ light, mode, selectTheme }) {
  const [open, setOpen] = useState(false),
    [active, setActive] = useState("Home");
  useEffect(() => {
    const scroll = () =>
      setActive(
        innerHeight + scrollY >= document.documentElement.scrollHeight - 3
          ? "Contact"
          : sections
              .filter(
                (id) =>
                  document.getElementById(id).getBoundingClientRect().top <=
                  innerHeight * 0.35,
              )
              .pop() || "Home",
      );
    scroll();
    addEventListener("scroll", scroll, { passive: true });
    return () => removeEventListener("scroll", scroll);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
      className="wrap flex items-center justify-between"
    >
      <a
        href="#Home"
        className="brand flex items-center gap-2"
        onClick={() => setOpen(false)}
      >
        <BrandMark />
        Hamza<span>.</span>
      </a>
      <nav className={open ? "opened" : ""}>
        {sections.map((id) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={active === id ? "location" : undefined}
            onClick={() => setOpen(false)}
          >
            {id}
          </a>
        ))}
      </nav>
      <div className="header-actions flex gap-3 items-center">
        <ThemeControl mode={mode} light={light} selectTheme={selectTheme} />
        <a href={github} className="git flex items-center gap-2">
          <Github />
          GitHub <ArrowUpRight size={15} />
        </a>
        <button
          className="menu"
          aria-expanded={open}
          aria-label="Navigation menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Hero({ light }) {
  return (
    <section id="Home">
      <Sky light={light} />
      <div className="wrap stage">
        <div className="intro">
          <div className="label">
            <i />
            Full Stack Developer
          </div>
          <h1>
            Building
            <br />
            Digital
            <br />
            <span>Experiences.</span>
          </h1>
          <p>
            I'm <strong>Rao Muhammad Hamza</strong>. I build web apps with the
            MERN stack and explore AI &amp; ML with Python.
          </p>
          <div className="hero-actions flex gap-3 mt-8">
            <a className="primary" href="#Projects">
              View projects <ArrowRight size={18} />
            </a>
            <a className="secondary" href="#Contact">
              Get in touch <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <aside className="profile-card">
          <div className="flex gap-4 items-center">
            <div className="avatar"><BrandMark /></div>
            <div>
              <b>Rao Muhammad Hamza</b>
              <small>Full Stack Developer</small>
            </div>
          </div>
          <div className="flex justify-between items-center pt-4 mt-5 border-t border-white/15">
            <span className="flex items-center gap-2">
              <MapPin size={15} />
              Pakistan
            </span>
            <a href={github} className="flex gap-2 items-center">
              <Github />
              GitHub <ArrowUpRight size={14} />
            </a>
          </div>
        </aside>
        <a href="#About" className="down" aria-label="Scroll to About">
          <ChevronDown />
        </a>
      </div>
    </section>
  );
}
function Projects() {
  const [work, setWork] = useState(projects);
  useEffect(() => {
    if (import.meta.env.VITE_PROJECTS_API !== "true") return;
    fetch("./api/projects", { signal: AbortSignal.timeout(4000) })
      .then((r) => r.json())
      .then((rows) => {
        if (
          Array.isArray(rows) &&
          rows.length &&
          rows.every(
            (p) =>
              /^[\w-]+$/.test(p.repo) &&
              typeof p.title === "string" &&
              typeof p.description === "string" &&
              Array.isArray(p.tags) &&
              p.tags.every((t) => typeof t === "string"),
          )
        )
          setWork(rows);
      })
      .catch(() => {});
  }, []);
  return (
    <section id="Projects">
      <h2>Featured projects</h2>
      <div className="grid md:grid-cols-2 gap-5">
        {work.map((p) => (
          <AnimatedCard as="a" className="project-card" key={p.repo} href={github + "/" + p.repo}>
            <div className={p.repo === "hamza-portfolio" ? "project-visual landscape-visual" : "project-visual repository-visual"} aria-hidden="true">
              {p.repo === "hamza-portfolio" ? (
                <>
                  <img src="./dusk.webp" alt="" loading="lazy" decoding="async" width="1536" height="1024" />
                  <img className="day-preview" src="./daybreak.webp" alt="" loading="lazy" decoding="async" width="1536" height="1024" />
                  <div className="preview-mark"><BrandMark /></div>
                </>
              ) : (
                <div className="repository-decoration"><GitBranch size={44} /><span>&lt;/&gt;</span></div>
              )}
              <span className="project-arrow"><ArrowUpRight size={19} /></span>
            </div>
            <div className="project-detail">
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <Tags items={p.tags} />
              <span className="project-link">View repository <ArrowRight size={15} /></span>
            </div>
          </AnimatedCard>
        ))}
      </div>
    </section>
  );
}
function Tags({ items }) {
  return (
    <div className="flex flex-wrap gap-2 mt-5">
      {items.map((t) => (
        <span className="tag" key={t}>
          {t}
        </span>
      ))}
    </div>
  );
}
function App() {
  const [mode, setMode] = useState(readTheme);
  const [systemDark, setSystemDark] = useState(() => matchMedia(THEME_QUERY).matches);
  const light = themeIsLight(mode, systemDark);
  useEffect(() => {
    const media = matchMedia(THEME_QUERY);
    const update = () => setSystemDark(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useLayoutEffect(() => {
    const resolved = light ? "light" : "dark";
    document.documentElement.dataset.theme = resolved;
    const favicon = document.getElementById("site-favicon");
    if (favicon) favicon.href = "./icon-" + resolved + ".svg";
  }, [light]);
  useLayoutEffect(() => {
    // The hash may have been resolved before React had mounted the sections.
    const id = window.location.hash.slice(1);
    if (sections.includes(id) && id !== "Home") {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const elapsed = performance.now() - Number(root.dataset.bootAt || 0);
    const timer = setTimeout(() => { delete root.dataset.loading; }, reduced ? 0 : Math.max(0, 880 - elapsed));
    return () => clearTimeout(timer);
  }, []);
  const selectTheme = (value) => {
    saveTheme(value);
    setMode(value);
  };
  return (
    <div className={light ? "light" : ""}>
      <Cursor />
      <NavigationProgress />
      <Header
        light={light}
        mode={mode}
        selectTheme={selectTheme}
      />
      <main>
        <Hero light={light} />
        <div className="wrap content">
          <section id="About">
            <h2>About me</h2>
            <p className="max-w-3xl">
              I'm Hamza, a full stack developer based in Pakistan. My work spans
              React interfaces, Node.js APIs and software testing. I like
              tracing a feature from the first click to the database, then
              testing what happens when many users click at once.
            </p>
          </section>
          <TechnologyStack />
          <Projects />
        </div>
      </main>
      <footer className="wrap content">
        <Contact github={github} />
        <div className="footer-links flex justify-between py-9 text-sm">
          <span>© Rao Muhammad Hamza</span>
          <a className="flex gap-2" href="#Home">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
