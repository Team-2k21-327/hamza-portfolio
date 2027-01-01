import Cursor from "./Cursor.jsx";
import Sky from "./Sky.jsx";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Moon,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  CodeXml,
  Menu,
  X,
  Layers,
  Server,
  BrainCircuit,
  ChevronDown,
  ArrowUp,
  Braces,
  MessageCircle,
  GitBranch,
} from "lucide-react";
import projects from "./projects.json";
import "./style.css";

const github = "https://github.com/Team-2k21-327";
const sections = ["Home", "About", "Skills", "Projects", "Contact"];
const stacks = [
  [Layers, "Frontend", ["HTML", "CSS", "JavaScript", "Tailwind CSS", "React"]],
  [Server, "Backend", ["Node.js", "Express.js", "MongoDB"]],
  [BrainCircuit, "AI & ML", ["Python"]],
];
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
function Header({ light, toggle }) {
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
        <CodeXml size={26} />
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
      <div className="flex gap-3 items-center">
        <button
          aria-label={"Switch to " + (light ? "dark" : "light") + " theme"}
          onClick={toggle}
        >
          {light ? <Moon /> : <Sun />}
        </button>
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
          <div className="flex gap-3 mt-8">
            <a className="primary" href="#Projects">
              View projects <ArrowRight size={18} />
            </a>
            <a className="secondary" href="#Contact">
              Get in touch <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <aside>
          <div className="flex gap-4 items-center">
            <div className="avatar">RH</div>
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
        {work.map((p, i) => (
          <a className="card" key={p.repo} href={github + "/" + p.repo}>
            <div className="flex justify-between">
              {i ? <GitBranch /> : <Braces />}
              <ArrowUpRight />
            </div>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <Tags items={p.tags} />
          </a>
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
  const [light, setLight] = useState(
    () => localStorage.getItem("theme") === "light",
  );
  return (
    <div className={light ? "light" : ""}>
      <Cursor />
      <Header
        light={light}
        toggle={() => {
          localStorage.setItem("theme", light ? "dark" : "light");
          setLight(!light);
        }}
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
          <section id="Skills">
            <h2>Technical stack</h2>
            <div className="grid md:grid-cols-3 gap-5">
              {stacks.map(([Icon, title, items]) => (
                <article key={title} className="card">
                  <Icon />
                  <h3>{title}</h3>
                  <Tags items={items} />
                </article>
              ))}
            </div>
          </section>
          <Projects />
          <section id="Contact">
            <h2>Get in touch</h2>
            <p>
              Have a project idea or a question about my code? Start a public
              conversation on GitHub.
            </p>
            <a
              className="primary mt-7"
              href={github + "/hamza-portfolio/issues/new"}
            >
              <MessageCircle size={18} />
              Open a GitHub issue <ArrowUpRight size={17} />
            </a>
          </section>
          <footer className="flex justify-between py-9 text-sm">
            <span>© Rao Muhammad Hamza</span>
            <a className="flex gap-2" href="#Home">
              Back to top <ArrowUp size={17} />
            </a>
          </footer>
        </div>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
