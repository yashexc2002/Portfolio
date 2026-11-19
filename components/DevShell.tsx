"use client";

import { useEffect, useRef, useState } from "react";

const tabs = [
  { id: "about", label: "about.md" },
  { id: "projects", label: "projects/" },
  { id: "skills", label: "skills.json" },
  { id: "experience", label: "experience.log" },
  { id: "contact", label: "contact.sh" },
];

export default function DevShell() {
  const [active, setActive] = useState("about");
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLines, setTerminalLines] = useState<string[]>(["type 'help' for commands"]);
  const [time, setTime] = useState("");
  const [position, setPosition] = useState("Ln 1, Col 1");
  const konami = useRef<string[]>([]);
  const paletteInput = useRef<HTMLInputElement>(null);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
    setPaletteOpen(false);
  };

  useEffect(() => {
    const saved = localStorage.getItem("portfolio-theme");
    if (saved === "amber") document.body.dataset.theme = "amber";
    else document.body.dataset.theme = "green";

    const onScroll = () => {
      let current = "about";
      tabs.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) current = id;
      });
      setActive(current);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const percent = max > 0 ? Math.round((window.scrollY / max) * 100) : 0;
      setPosition(`Ln ${Math.max(1, Math.round(percent * 2.5))}, Col ${Math.round((window.innerWidth / 2) + window.scrollY / 50)}`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const updateTime = () => setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }));
    updateTime();
    const interval = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const sequence = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement)?.tagName === "INPUT";
      if ((event.ctrlKey && event.key.toLowerCase() === "k") || (event.key === "/" && !typing)) {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (event.key === "`" && !typing) {
        event.preventDefault();
        setTerminalOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setTerminalOpen(false);
      }
      konami.current = [...konami.current, event.key].slice(-sequence.length);
      if (konami.current.join(",") === sequence.join(",")) {
        document.body.dataset.theme = "amber";
        localStorage.setItem("portfolio-theme", "amber");
        setTerminalLines((lines) => [...lines, "sudo: easter egg unlocked"]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (paletteOpen) setTimeout(() => paletteInput.current?.focus(), 0);
  }, [paletteOpen]);

  const filtered = tabs.filter((tab) => tab.label.toLowerCase().includes(paletteQuery.toLowerCase()));

  const runTerminal = (raw: string) => {
    const command = raw.trim();
    if (!command) return;
    let output = "";
    const [name, arg] = command.split(/\s+/);
    if (name === "help") output = "help  about  projects  skills  contact  resume  theme green|amber  clear";
    else if (name === "about") scrollTo("about");
    else if (name === "projects") scrollTo("projects");
    else if (name === "skills") scrollTo("skills");
    else if (name === "contact") scrollTo("contact");
    else if (name === "resume") output = "resume: no resume file was found";
    else if (name === "theme" && (arg === "green" || arg === "amber")) {
      document.body.dataset.theme = arg;
      localStorage.setItem("portfolio-theme", arg);
      output = `theme set: ${arg}`;
    } else if (name === "clear") {
      setTerminalLines([]);
      setTerminalInput("");
      return;
    } else if (name === "sudo") output = "permission denied: nice try";
    else output = `command not found: ${command}`;
    setTerminalLines((lines) => [...lines, `$ ${command}`, output].filter(Boolean));
    setTerminalInput("");
  };

  return (
    <>
      <nav className="window-bar" aria-label="Primary navigation">
        <div className="window-controls" aria-hidden="true">
          <span className="window-dot" /><span className="window-dot" /><span className="window-dot" />
        </div>
        <button className="menu-button" aria-expanded={menuOpen} aria-label="Toggle navigation" onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? "close" : "menu"}
        </button>
        <div className={`tab-nav ${menuOpen ? "open" : ""}`}>
          {tabs.map((tab) => (
            <a key={tab.id} href={`#${tab.id}`} className={`tab-link ${active === tab.id ? "active" : ""}`} onClick={(event) => { event.preventDefault(); scrollTo(tab.id); }}>
              {tab.label}
            </a>
          ))}
        </div>
        <button className="terminal-button" aria-label="Toggle mini terminal" onClick={() => setTerminalOpen((open) => !open)}>›_</button>
      </nav>

      {paletteOpen && (
        <div className="command-palette" role="dialog" aria-label="Command palette">
          <input ref={paletteInput} className="palette-input" value={paletteQuery} onChange={(event) => setPaletteQuery(event.target.value)} placeholder="jump to: type a filename..." aria-label="Jump to section"
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") { event.preventDefault(); setSelected((value) => Math.min(value + 1, filtered.length - 1)); }
              if (event.key === "ArrowUp") { event.preventDefault(); setSelected((value) => Math.max(value - 1, 0)); }
              if (event.key === "Enter" && filtered[selected]) scrollTo(filtered[selected].id);
            }} />
          <ul className="palette-list">
            {filtered.map((tab, index) => (
              <li key={tab.id}><button className={`palette-item ${selected === index ? "selected" : ""}`} onClick={() => scrollTo(tab.id)}><span>{tab.label}</span><span>Enter</span></button></li>
            ))}
          </ul>
        </div>
      )}

      {terminalOpen && (
        <aside className="mini-terminal" aria-label="Mini terminal">
          <div className="terminal-head"><span>yash@portfolio:~</span><button className="terminal-close" aria-label="Close mini terminal" onClick={() => setTerminalOpen(false)}>×</button></div>
          <div className="terminal-output" aria-live="polite">{terminalLines.map((line, index) => <p key={`${line}-${index}`}>{line}</p>)}</div>
          <form className="terminal-input-row" onSubmit={(event) => { event.preventDefault(); runTerminal(terminalInput); }}>
            <span>$</span><input className="terminal-input" value={terminalInput} onChange={(event) => setTerminalInput(event.target.value)} aria-label="Terminal command" autoComplete="off" />
          </form>
        </aside>
      )}

      <footer className="status-bar" aria-label="Status bar">
        <span className="branch">main</span>
        <span>✓ 0 errors</span>
        <span>{active}</span>
        <span>{position}</span>
        <span className="status-right">{time}</span>
      </footer>
    </>
  );
}
