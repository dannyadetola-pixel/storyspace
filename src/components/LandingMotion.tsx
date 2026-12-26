"use client";

import { useEffect } from "react";

// Pointer and scroll effects for the signed-out landing page. Pure enhancement:
// the page reads fully without this, and it stays off for reduced-motion users.
export default function LandingMotion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: Array<() => void> = [];

    // Scroll reveals run for everyone who allows motion.
    const revealTargets = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (reduce || !("IntersectionObserver" in window)) {
      revealTargets.forEach((el) => el.classList.add("ld-in"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("ld-in");
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      revealTargets.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
    }

    if (!reduce) {
      // Spotlight follows the pointer on desktop. On phones the element is hidden by CSS.
      const spot = document.querySelector<HTMLElement>("[data-spot]");
      const onMove = (e: PointerEvent) => {
        if (!spot) return;
        spot.style.left = `${e.clientX}px`;
        spot.style.top = `${e.clientY}px`;
      };
      window.addEventListener("pointermove", onMove);
      cleanups.push(() => window.removeEventListener("pointermove", onMove));

      // Covers tilt toward the pointer.
      document.querySelectorAll<HTMLElement>(".ld-tilt").forEach((cover) => {
        const move = (e: PointerEvent) => {
          const r = cover.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          cover.style.transform = `rotateX(${-y * 10}deg) rotateY(${x * 12}deg)`;
        };
        const leave = () => (cover.style.transform = "");
        cover.addEventListener("pointermove", move);
        cover.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          cover.removeEventListener("pointermove", move);
          cover.removeEventListener("pointerleave", leave);
        });
      });

      // Buttons lean toward the pointer.
      document.querySelectorAll<HTMLElement>(".ld-magnetic").forEach((btn) => {
        const move = (e: PointerEvent) => {
          const r = btn.getBoundingClientRect();
          const x = e.clientX - r.left - r.width / 2;
          const y = e.clientY - r.top - r.height / 2;
          btn.style.transform = `translate(${x * 0.15}px, ${y * 0.25}px)`;
        };
        const leave = () => (btn.style.transform = "");
        btn.addEventListener("pointermove", move);
        btn.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          btn.removeEventListener("pointermove", move);
          btn.removeEventListener("pointerleave", leave);
        });
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
