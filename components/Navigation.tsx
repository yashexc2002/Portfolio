"use client";

import { useEffect, useState } from "react";
import { FiHome, FiLayers, FiCpu, FiArrowUpRight, FiTerminal } from "react-icons/fi";
import DevShell from "@/components/DevShell";

const NAV_ITEMS = [
  { id: "hero", label: "Home", num: "00", Icon: FiHome },
  { id: "work", label: "Work", num: "01", Icon: FiLayers },
  { id: "craft", label: "Craft", num: "02", Icon: FiCpu },
  { id: "contact", label: "Contact", num: "03", Icon: FiArrowUpRight },
] as const;

export default function Navigation() {
  const [active, setActive] = useState("hero");
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      let current = "hero";
      for (const { id } of NAV_ITEMS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) {
          current = id;
        }
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* ════ Desktop Top Fixed Minimal Bar (>= md) ════ */}
      <header className="hidden md:flex fixed top-0 left-0 right-0 z-50 h-[72px] items-center justify-between px-6 lg:px-12 border-b border-hairline bg-bg/85 backdrop-blur-md">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("hero");
          }}
          className="inline-flex items-center gap-3 font-display text-sm font-bold tracking-[0.14em] uppercase text-bone hover:text-vermilion transition-colors"
        >
          <span className="w-1.5 h-1.5 bg-vermilion inline-block" aria-hidden="true" />
          Yash Oberoi
        </a>

        <nav className="flex items-center gap-7 lg:gap-9" aria-label="Primary navigation">
          {NAV_ITEMS.slice(1).map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(item.id);
              }}
              className={`font-mono text-[11px] tracking-[0.1em] uppercase transition-colors duration-200 ${
                active === item.id
                  ? "text-vermilion"
                  : "text-muted hover:text-bone"
              }`}
            >
              <span className="text-vermilion/60 mr-1.5">{item.num} —</span>
              {item.label}
            </a>
          ))}

          <div className="flex items-center gap-2 pl-3 border-l border-hairline">
            <button
              type="button"
              onClick={() => setPaletteOpen((v) => !v)}
              className="h-8 px-2.5 flex items-center justify-center border border-hairline text-muted hover:text-bone hover:border-hairline-hover transition-colors font-mono text-[10px] tracking-wider cursor-pointer bg-transparent"
              aria-label="Open command palette (Ctrl+K)"
              title="Command palette (Ctrl+K)"
            >
              ⌘K
            </button>
            <button
              type="button"
              onClick={() => setTerminalOpen((v) => !v)}
              className={`h-8 w-8 flex items-center justify-center border transition-colors font-mono text-xs cursor-pointer bg-transparent ${
                terminalOpen
                  ? "border-vermilion text-vermilion"
                  : "border-hairline text-muted hover:text-vermilion hover:border-vermilion/40"
              }`}
              aria-label="Toggle developer terminal"
              aria-expanded={terminalOpen}
              title="Toggle terminal (`)"
            >
              {">_"}
            </button>
          </div>
        </nav>
      </header>

      {/* ════ Mobile Top Micro Header (< md) ════ */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-4 border-b border-hairline bg-bg/90 backdrop-blur-md">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("hero");
          }}
          className="inline-flex items-center gap-2.5 font-display text-xs font-bold tracking-[0.14em] uppercase text-bone"
        >
          <span className="w-1.5 h-1.5 bg-vermilion inline-block" aria-hidden="true" />
          Yash Oberoi
        </a>

        <button
          type="button"
          onClick={() => setTerminalOpen((v) => !v)}
          className={`h-8 px-2.5 flex items-center gap-1.5 border font-mono text-[10px] tracking-wider cursor-pointer bg-transparent transition-colors ${
            terminalOpen
              ? "border-vermilion text-vermilion"
              : "border-hairline text-muted hover:text-vermilion"
          }`}
          aria-label="Toggle developer terminal"
          aria-expanded={terminalOpen}
        >
          <FiTerminal className="w-3 h-3" aria-hidden="true" />
          <span>SHELL</span>
        </button>
      </header>

      {/* ════ Mobile Fixed Bottom Navigation Bar (< md, 4 clean icons) ════ */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-16 pb-[env(safe-area-inset-bottom)] flex items-center justify-around border-t border-hairline bg-bg/95 backdrop-blur-md"
        aria-label="Mobile bottom navigation"
      >
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(id);
              }}
              className={`relative flex flex-col items-center justify-center gap-1 px-4 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors ${
                isActive ? "text-vermilion" : "text-muted"
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-5 h-[2px] bg-vermilion"
                  aria-hidden="true"
                />
              )}
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{label}</span>
            </a>
          );
        })}
      </nav>

      {/* ════ Restyled Interactive Shell & Command Palette ════ */}
      <DevShell
        terminalOpen={terminalOpen}
        setTerminalOpen={setTerminalOpen}
        paletteOpen={paletteOpen}
        setPaletteOpen={setPaletteOpen}
      />
    </>
  );
}
