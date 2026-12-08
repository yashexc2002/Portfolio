"use client";

import { useEffect, useState } from "react";
import {
  FiArrowUpRight,
  FiHome,
  FiLayers,
  FiPackage,
  FiTerminal,
  FiUser,
} from "react-icons/fi";
import DevShell from "@/components/DevShell";

const NAV_ITEMS = [
  { id: "hero", label: "Home", Icon: FiHome },
  { id: "products", label: "Products", Icon: FiPackage },
  { id: "projects", label: "Projects", Icon: FiLayers },
  { id: "about", label: "About", Icon: FiUser },
  { id: "contact", label: "Contact", Icon: FiArrowUpRight },
] as const;

export default function Navigation() {
  const [active, setActive] = useState("hero");
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      let current = "hero";
      for (const { id } of NAV_ITEMS) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= 140) {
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
      <header className="fixed left-0 right-0 top-0 z-50 hidden h-[72px] items-center justify-between border-b border-hairline bg-bg/80 px-6 backdrop-blur-xl md:flex lg:px-12">
        <a
          href="#hero"
          onClick={(event) => {
            event.preventDefault();
            scrollTo("hero");
          }}
          className="inline-flex items-center gap-3 font-display text-sm font-semibold tracking-[-0.02em] text-bone transition-colors hover:text-vermilion"
        >
          <span className="h-2 w-2 rounded-full bg-vermilion" aria-hidden="true" />
          Yash Oberoi
        </a>

        <nav className="flex items-center gap-5 lg:gap-8" aria-label="Primary navigation">
          {NAV_ITEMS.slice(1).map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(event) => {
                event.preventDefault();
                scrollTo(item.id);
              }}
              aria-current={active === item.id ? "location" : undefined}
              className={`text-sm transition-colors ${
                active === item.id
                  ? "text-vermilion"
                  : "text-muted hover:text-bone"
              }`}
            >
              {item.label}
            </a>
          ))}

          <div className="ml-1 flex items-center gap-2 border-l border-hairline pl-5">
            <button
              type="button"
              onClick={() => setPaletteOpen((open) => !open)}
              className="flex h-9 items-center justify-center rounded-full border border-hairline px-3 font-mono text-[10px] text-muted transition-colors hover:border-hairline-hover hover:text-bone"
              aria-label="Open command palette (Ctrl+K)"
              title="Command palette (Ctrl+K)"
            >
              ⌘K
            </button>
            <button
              type="button"
              onClick={() => setTerminalOpen((open) => !open)}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                terminalOpen
                  ? "border-vermilion text-vermilion"
                  : "border-hairline text-muted hover:border-hairline-hover hover:text-vermilion"
              }`}
              aria-label="Toggle developer terminal"
              aria-expanded={terminalOpen}
              title="Toggle terminal (`)"
            >
              <FiTerminal className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      <header className="fixed left-0 right-0 top-0 z-50 flex h-14 items-center justify-between border-b border-hairline bg-bg/85 px-4 backdrop-blur-xl md:hidden">
        <a
          href="#hero"
          onClick={(event) => {
            event.preventDefault();
            scrollTo("hero");
          }}
          className="inline-flex items-center gap-2.5 font-display text-sm font-semibold text-bone"
        >
          <span className="h-2 w-2 rounded-full bg-vermilion" aria-hidden="true" />
          Yash Oberoi
        </a>
        <button
          type="button"
          onClick={() => setTerminalOpen((open) => !open)}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
            terminalOpen
              ? "border-vermilion text-vermilion"
              : "border-hairline text-muted"
          }`}
          aria-label="Toggle developer terminal"
          aria-expanded={terminalOpen}
        >
          <FiTerminal className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 flex h-[68px] items-center justify-around border-t border-hairline bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
        aria-label="Mobile bottom navigation"
      >
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              onClick={(event) => {
                event.preventDefault();
                scrollTo(id);
              }}
              aria-current={isActive ? "location" : undefined}
              className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 text-[8px] uppercase tracking-[0.08em] transition-colors ${
                isActive ? "text-vermilion" : "text-muted"
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 h-0.5 w-6 rounded-full bg-vermilion"
                  aria-hidden="true"
                />
              )}
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </a>
          );
        })}
      </nav>

      <DevShell
        terminalOpen={terminalOpen}
        setTerminalOpen={setTerminalOpen}
        paletteOpen={paletteOpen}
        setPaletteOpen={setPaletteOpen}
      />
    </>
  );
}
