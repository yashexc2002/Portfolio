"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { SiCodechef, SiLeetcode } from "react-icons/si";
import { PORTFOLIO_PROFILE, SOCIAL_LINKS } from "@/lib/portfolio";
import { webAudio } from "@/lib/webAudio";

interface TopNavProps {
  transparent?: boolean;
}

const ROUTE_LINKS = [
  { href: "/products", label: "Products" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

function SocialIcon({ label }: { label: string }) {
  if (label === "GitHub") {
    return <FaGithub className="w-4 h-4" aria-hidden="true" />;
  }
  if (label === "LinkedIn") {
    return <FaLinkedin className="w-4 h-4" aria-hidden="true" />;
  }
  if (label === "CodeChef") {
    return <SiCodechef className="w-4 h-4" aria-hidden="true" />;
  }
  return <SiLeetcode className="w-4 h-4" aria-hidden="true" />;
}

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      {muted ? (
        <>
          <line x1="22" y1="9" x2="16" y2="15" stroke="var(--accent)" />
          <line x1="16" y1="9" x2="22" y2="15" stroke="var(--accent)" />
        </>
      ) : (
        <>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke="var(--accent)" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" strokeOpacity="0.6" />
        </>
      )}
    </svg>
  );
}

export default function TopNav({ transparent = false }: TopNavProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [muted, setMuted] = useState(false);

  const handleRouteClick = (href: string) => {
    webAudio.playUiTap(true);
    if (href === "/projects") {
      document.documentElement.classList.remove("home-no-scroll");
      document.body.classList.remove("home-no-scroll");
    }
  };

  useEffect(() => {
    webAudio.initAutoArm();
    const syncMute = () => setMuted(webAudio.isMuted());
    const id = window.requestAnimationFrame(syncMute);
    const unsub = webAudio.subscribe(syncMute);
    return () => {
      window.cancelAnimationFrame(id);
      unsub();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Ensure non-home routes always scroll normally, even across client transitions
  useEffect(() => {
    if (pathname !== "/") {
      document.documentElement.classList.remove("home-no-scroll");
      document.body.classList.remove("home-no-scroll");
    }
  }, [pathname]);

  const resumeTitle = PORTFOLIO_PROFILE.resumePending
    ? "Add resume.pdf to public/ to enable download"
    : "Download resume PDF";

  return (
    <header
      className={`relative z-30 w-full ${
        transparent
          ? "bg-transparent"
          : "sticky top-0 border-b border-white/10 bg-abyss/92"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-3 sm:px-6 py-2 sm:py-2.5">
        <Link
          href="/"
          aria-label="Yash Oberoi home"
          onClick={() => webAudio.playUiTap(true)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center plaque-surface px-3 font-bodoni text-xl font-semibold leading-none text-white transition-colors duration-150 hover:border-[rgba(var(--accent-rgb),0.68)]"
          style={{
            borderBottomColor:
              "color-mix(in srgb, var(--accent) 68%, rgba(242, 242, 239, 0.12))",
          }}
        >
          YO
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 lg:gap-1.5"
        >
          {ROUTE_LINKS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => handleRouteClick(item.href)}
                className={`inline-flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium transition-colors duration-150 ${
                  active
                    ? "border border-[rgba(var(--accent-rgb),0.55)] bg-raised text-white shadow-[inset_0_1px_0_rgba(var(--accent-rgb),0.25)]"
                    : "text-white/78 hover:text-white hover:underline decoration-[var(--accent)] decoration-1 underline-offset-4"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <a
            href={PORTFOLIO_PROFILE.resumeLink}
            download
            title={resumeTitle}
            onClick={() => webAudio.playUiTap(true)}
            className="inline-flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium text-white/78 transition-colors duration-150 hover:text-white hover:underline decoration-[var(--accent)] decoration-1 underline-offset-4"
          >
            Resume
          </a>

          <div
            className="ml-1.5 flex items-center gap-1.5 border-l border-[rgba(var(--accent-rgb),0.22)] pl-2.5"
            aria-label="Social and coding profiles"
          >
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
                onClick={() => webAudio.playUiTap(true)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border border-[rgba(var(--accent-rgb),0.25)] bg-raised text-white/80 shadow-[inset_0_1px_0_rgba(var(--accent-rgb),0.18)] transition-colors duration-150 hover:border-[rgba(var(--accent-rgb),0.72)] hover:text-white"
              >
                <SocialIcon label={social.label} />
              </a>
            ))}
            <button
              type="button"
              onClick={() => webAudio.toggleMute()}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              aria-pressed={!muted}
              title={muted ? "Sound off — click to enable" : "Sound on — click to mute"}
              className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-[6px] border border-[rgba(var(--accent-rgb),0.25)] bg-raised text-white/80 shadow-[inset_0_1px_0_rgba(var(--accent-rgb),0.18)] transition-colors duration-150 hover:border-[rgba(var(--accent-rgb),0.72)] hover:text-white"
            >
              <SoundIcon muted={muted} />
            </button>
          </div>
        </nav>

        {/* Mobile sound & menu trigger */}
        <div className="md:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={() => webAudio.toggleMute()}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            aria-pressed={!muted}
            title={muted ? "Sound off" : "Sound on"}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center plaque-surface text-white"
          >
            <SoundIcon muted={muted} />
          </button>

          <button
            type="button"
            onClick={() => {
              webAudio.playUiTap(true);
              setMenuOpen((prev) => !prev);
            }}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center plaque-surface px-4 text-sm font-medium text-white cursor-pointer"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* Mobile full-screen menu drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="md:hidden fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-abyss/96 p-5"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center plaque-surface px-3 font-bodoni text-xl font-semibold leading-none text-white"
              >
                YO
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center plaque-surface px-4 text-sm font-medium text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <nav aria-label="Mobile links" className="mt-5 flex flex-col gap-2.5">
              <Link
                href="/"
                onClick={() => {
                  webAudio.playUiTap(true);
                  setMenuOpen(false);
                }}
                className="flex min-h-[48px] items-center swatch-panel px-4 text-base font-medium text-white"
              >
                Home
              </Link>
              {ROUTE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    handleRouteClick(item.href);
                    setMenuOpen(false);
                  }}
                  className="flex min-h-[48px] items-center swatch-panel px-4 text-base font-medium text-white"
                >
                  {item.label}
                </Link>
              ))}
              <a
                href={PORTFOLIO_PROFILE.resumeLink}
                download
                title={resumeTitle}
                onClick={() => {
                  webAudio.playUiTap(true);
                  setMenuOpen(false);
                }}
                className="flex min-h-[48px] items-center btn-accent-quiet px-4 text-base font-medium text-white"
              >
                Resume
              </a>
            </nav>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 pt-4 border-t border-white/10">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-center gap-2 swatch-panel px-2 text-xs font-medium text-white"
              >
                <SocialIcon label={social.label} />
                <span>{social.label}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
