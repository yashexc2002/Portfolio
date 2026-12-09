"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface DetailHeroDropProps {
  children: React.ReactNode;
}

export default function DetailHeroDrop({ children }: DetailHeroDropProps) {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("yo_yank_entry") === "1") {
        window.scrollTo(0, 0);
        sessionStorage.removeItem("yo_yank_entry");
      }
    } catch {
      // Ignore storage errors.
    }
  }, []);

  useGSAP(
    () => {
      const el = heroRef.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(el, {
        y: -28,
        opacity: 0,
        duration: 0.45,
        ease: "power3.out",
        clearProps: "transform",
      });
    },
    { scope: heroRef },
  );

  return <div ref={heroRef}>{children}</div>;
}
