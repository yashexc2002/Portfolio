"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PRODUCTS_DATA, PROJECTS_DATA, SOCIAL_LINKS } from "@/lib/portfolio";

export interface ShellCommandTarget {
  id: string;
  num: string;
  label: string;
  meta: string;
}

const SHELL_TARGETS: ShellCommandTarget[] = [
  { id: "hero", num: "00", label: "Home", meta: "hero.section" },
  { id: "products", num: "01", label: "Products", meta: "my-products/" },
  { id: "projects", num: "02", label: "Projects", meta: "selected-projects/" },
  { id: "about", num: "03", label: "About", meta: "background/" },
  { id: "contact", num: "04", label: "Contact", meta: "connect.sh" },
];

interface DevShellProps {
  terminalOpen: boolean;
  setTerminalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  paletteOpen: boolean;
  setPaletteOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function DevShell({
  terminalOpen,
  setTerminalOpen,
  paletteOpen,
  setPaletteOpen,
}: DevShellProps) {
  const [paletteQuery, setPaletteQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLines, setTerminalLines] = useState<string[]>([
    "yash@portfolio // type 'help' for commands",
  ]);
  const [easterEggUnlocked, setEasterEggUnlocked] = useState(false);

  const konami = useRef<string[]>([]);
  const paletteInputRef = useRef<HTMLInputElement>(null);
  const terminalInputRef = useRef<HTMLInputElement>(null);
  const terminalBodyRef = useRef<HTMLDivElement>(null);

  const scrollTo = useCallback(
    (id: string) => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      setPaletteOpen(false);
    },
    [setPaletteOpen],
  );

  useEffect(() => {
    const sequence = [
      "ArrowUp",
      "ArrowUp",
      "ArrowDown",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
      "b",
      "a",
    ];

    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if (
        ((event.metaKey || event.ctrlKey) &&
          event.key.toLowerCase() === "k") ||
        (event.key === "/" && !typing)
      ) {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        setPaletteQuery("");
        setSelected(0);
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
        setEasterEggUnlocked(true);
        setTerminalOpen(true);
        setTerminalLines((lines) => [
          ...lines,
          "sudo: architectural override unlocked [datum #B8D7A5 active]",
        ]);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setPaletteOpen, setTerminalOpen]);

  useEffect(() => {
    if (paletteOpen) {
      const id = window.setTimeout(() => paletteInputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [paletteOpen]);

  useEffect(() => {
    if (terminalOpen) {
      const id = window.setTimeout(() => terminalInputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [terminalOpen]);

  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [terminalLines]);

  const filtered = SHELL_TARGETS.filter(
    (item) =>
      item.label.toLowerCase().includes(paletteQuery.toLowerCase()) ||
      item.meta.toLowerCase().includes(paletteQuery.toLowerCase()),
  );

  const runTerminal = (raw: string) => {
    const command = raw.trim();
    if (!command) return;

    const [name] = command.toLowerCase().split(/\s+/);
    let output: string[] = [];

    if (name === "help") {
      output = [
        "navigation : about · products · projects · contact",
        "actions    : ls · resume · github · linkedin · clear",
      ];
    } else if (name === "home" || name === "hero") {
      scrollTo("hero");
      output = ["navigating -> 00 Home"];
    } else if (name === "products" || name === "product") {
      scrollTo("products");
      output = ["navigating -> 01 My Products"];
    } else if (name === "projects" || name === "work") {
      scrollTo("projects");
      output = ["navigating -> 02 Projects"];
    } else if (name === "about" || name === "skills" || name === "experience" || name === "dsa") {
      scrollTo("about");
      output = ["navigating -> 03 About"];
    } else if (name === "contact") {
      scrollTo("contact");
      output = ["navigating -> 04 Contact"];
    } else if (name === "ls") {
      output = [...PRODUCTS_DATA, ...PROJECTS_DATA].map(
        (project) =>
          `${project.id}  ${project.title}  (${project.stack.join(", ")})`,
      );
    } else if (name === "resume") {
      output = ["resume.pdf: pending upload — check back soon"];
    } else if (name === "github") {
      const gh = SOCIAL_LINKS.find((s) => s.label === "GitHub");
      output = [gh ? `github -> ${gh.href}` : "github link unavailable"];
    } else if (name === "linkedin") {
      const li = SOCIAL_LINKS.find((s) => s.label === "LinkedIn");
      output = [li ? `linkedin -> ${li.href}` : "linkedin link unavailable"];
    } else if (name === "clear") {
      setTerminalLines([]);
      setTerminalInput("");
      return;
    } else if (name === "sudo") {
      output = ["permission denied: architectural core locked"];
    } else {
      output = [`command not found: ${command} (type 'help')`];
    }

    setTerminalLines((lines) => [...lines, `$ ${command}`, ...output]);
    setTerminalInput("");
  };

  return (
    <>
      {/* ════ Command Palette (Cmd/Ctrl + K or /) ════ */}
      <AnimatePresence>
        {paletteOpen && (
          <>
            <motion.div
              key="palette-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-[190] bg-bg/75 backdrop-blur-xs"
              onClick={() => setPaletteOpen(false)}
            />
            <motion.div
              key="palette-dialog"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="fixed z-[200] top-20 md:top-28 left-1/2 -translate-x-1/2 w-[min(520px,calc(100%-32px))] border border-hairline-hover bg-elevated shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
            >
              <div className="flex items-center justify-between px-4 py-2 border-b border-hairline bg-surface/60">
                <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-vermilion">
                  NAVIGATION // JUMP TO
                </span>
                <span className="font-mono text-[10px] text-muted">ESC</span>
              </div>

              <input
                ref={paletteInputRef}
                className="w-full h-12 px-4 bg-bg border-b border-hairline text-bone text-sm font-mono outline-none placeholder:text-muted/50"
                value={paletteQuery}
                onChange={(e) => {
                  setPaletteQuery(e.target.value);
                  setSelected(0);
                }}
                placeholder="Type a section name..."
                aria-label="Jump to section"
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSelected((v) =>
                      filtered.length > 0 ? Math.min(v + 1, filtered.length - 1) : 0,
                    );
                  }
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSelected((v) => Math.max(v - 1, 0));
                  }
                  if (e.key === "Enter" && filtered[selected]) {
                    scrollTo(filtered[selected].id);
                  }
                }}
              />

              <ul className="p-1.5 list-none m-0">
                {filtered.length === 0 ? (
                  <li className="px-3 py-3 font-mono text-xs text-muted">
                    No matching sections.
                  </li>
                ) : (
                  filtered.map((item, i) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => scrollTo(item.id)}
                        onMouseEnter={() => setSelected(i)}
                        className={`w-full flex justify-between items-center px-3 py-2.5 text-xs font-mono border-0 cursor-pointer transition-colors ${
                          selected === i
                            ? "bg-vermilion text-bg"
                            : "bg-transparent text-bone/80 hover:text-bone"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={
                              selected === i ? "text-bg/80" : "text-vermilion"
                            }
                          >
                            {item.num}
                          </span>
                          <span className="tracking-wide uppercase">
                            {item.label}
                          </span>
                          <span
                            className={`text-[10px] ${
                              selected === i ? "text-bg/70" : "text-muted"
                            }`}
                          >
                            {item.meta}
                          </span>
                        </span>
                        <span className="text-[10px] opacity-70">ENTER</span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ════ Interactive Terminal Drawer (` or >_ button) ════ */}
      <AnimatePresence>
        {terminalOpen && (
          <motion.aside
            key="mini-terminal"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="fixed z-[200] right-4 bottom-20 md:bottom-6 w-[min(500px,calc(100%-32px))] border border-hairline-hover bg-elevated shadow-2xl"
            aria-label="Interactive developer shell"
          >
            <div className="h-9 flex items-center justify-between px-3.5 border-b border-hairline bg-surface">
              <div className="flex items-center gap-2">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    easterEggUnlocked ? "bg-vermilion animate-pulse" : "bg-vermilion"
                  }`}
                />
                <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-muted">
                  yash@portfolio:~ // shell
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTerminalOpen(false)}
                className="text-muted hover:text-bone font-mono text-sm px-1 bg-transparent border-0 cursor-pointer leading-none transition-colors"
                aria-label="Close terminal"
              >
                ×
              </button>
            </div>

            <div
              ref={terminalBodyRef}
              className="h-[190px] overflow-y-auto p-3.5 font-mono text-xs leading-relaxed text-muted space-y-1"
              aria-live="polite"
            >
              {terminalLines.map((line, i) => (
                <p
                  key={`${i}-${line.slice(0, 12)}`}
                  className={`m-0 break-words ${
                    line.startsWith("$ ")
                      ? "text-bone"
                      : line.startsWith("sudo:")
                        ? "text-vermilion"
                        : "text-muted"
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>

            <form
              className="flex items-center border-t border-hairline px-3.5 py-2.5 bg-bg/70"
              onSubmit={(e) => {
                e.preventDefault();
                runTerminal(terminalInput);
              }}
            >
              <span className="font-mono text-xs text-vermilion mr-2">$</span>
              <input
                ref={terminalInputRef}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none font-mono text-xs text-bone placeholder:text-muted/40"
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                placeholder="help, ls, products, projects, about, contact..."
                autoComplete="off"
                aria-label="Terminal command input"
              />
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
