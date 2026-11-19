"use client";
import { useEffect, useState } from "react";
import Image from "next/image";

export default function Hero() {
  const [booted, setBooted] = useState(false);
  useEffect(() => {
    const alreadyBooted = sessionStorage.getItem("portfolio-booted") === "1";
    if (alreadyBooted) window.setTimeout(() => setBooted(true), 0);
    const timer = window.setTimeout(() => {
      setBooted(true);
      sessionStorage.setItem("portfolio-booted", "1");
    }, 2200);
    const skip = () => {
      window.clearTimeout(timer);
      setBooted(true);
      sessionStorage.setItem("portfolio-booted", "1");
    };
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      const y = window.scrollY;
      document.documentElement.style.setProperty("--hero-far", `${y * 0.08}px`);
      document.documentElement.style.setProperty("--hero-mid", `${y * 0.14}px`);
      document.documentElement.style.setProperty("--hero-near", `${y * 0.04}px`);
      frame = 0;
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section id="about" className="hero-section">
      <div className="hero-grid hero-far" aria-hidden="true" />
      <pre className="hero-code hero-mid" aria-hidden="true">{`const portfolio = {
  status: "active",
  stack: ["Next.js", "MERN", "AI"]
};`}</pre>
      <div className="hero-content hero-near">
        <div className="boot-line" aria-live="polite">
          {booted ? <><span>system ready</span><span className="block-cursor" /></> : <span className="typing-line">initializing yash-env<span className="block-cursor" /></span>}
        </div>
        {!booted && <span className="boot-skip">press any key to skip</span>}
        {booted && (
          <>
            <p className="prompt">yash@portfolio:~$ <span>whoami</span></p>
            <h1 className="ascii-name" aria-label="Yash Oberoi"><span>YASH</span><span>OBEROI</span></h1>
            <p className="hero-tagline">Crafting Scalable Web &amp; AI</p>
            <div className="hero-actions">
              <a href="#projects">./view-projects</a>
              <a href="/resume.pdf" download aria-disabled="true" title="Resume file not present">./download-resume <span>[pending]</span></a>
            </div>
          </>
        )}
      </div>
      <div className="hero-profile hero-near" aria-label="Profile image">
        <div className="profile-label"><span>profile.jpg</span><span>64-bit</span></div>
        <Image src="/profile.jpg" alt="Yash Oberoi" width={360} height={480} priority sizes="(max-width: 720px) 168px, 280px" />
        <div className="profile-label"><span>SYS.ACTIVE</span><span>NO.8459</span></div>
      </div>
    </section>
  );
}
