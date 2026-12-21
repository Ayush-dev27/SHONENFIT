"use client";

import { useEffect, useRef, useState } from "react";
import { motion, MotionValue, useMotionValue, useSpring, useTransform } from "framer-motion";

type Props = {
  image: string;
  name: string;
  accent: string;
  glow: string;
  archetype: string;
  quote: string;
  eyebrow: string;
};

/**
 * Large 3D character stage used on chat + training detail pages.
 * The character image parallaxes against pointer movement and scroll,
 * creating a depth illusion. CSS scanlines + accent glow finish the scene.
 */
export default function CharacterStage({
  image,
  name,
  accent,
  glow,
  archetype,
  quote,
  eyebrow,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(0);

  const rotateX = useSpring(useMotionValue(0), { stiffness: 120, damping: 20 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 120, damping: 20 });
  const translateX = useTransform(rotateY, [-8, 8], [-14, 14]);
  const translateYMotion = useTransform(rotateX, [-8, 8], [-10, 10]);
  // Combine the motion value with the scroll-driven offset.
  // useTransform with an array input + combiner is a valid hook form.
  const combinedY: MotionValue<string> = useTransform(
    [translateYMotion] as MotionValue<number>[],
    ([ty]: number[]) => `${ty + scrollY}px`,
  );

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const viewportCenter = window.innerHeight / 2;
      const delta = (center - viewportCenter) / window.innerHeight;
      setScrollY(delta * 30);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleMove(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 8);
    rotateX.set(-(py - 0.5) * 8);
  }
  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  const parts = name.split(" ");
  const last = parts.pop();
  const first = parts.join(" ");

  return (
    <div
      ref={ref}
      className="char-stage"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ ["--stage-accent" as any]: accent, ["--stage-glow" as any]: glow }}
    >
      <motion.div
        className="char-stage-bg"
        style={{
          rotateX,
          rotateY,
          x: translateX,
          y: combinedY,
          transformStyle: "preserve-3d",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={name} />
      </motion.div>
      <div className="char-stage-overlay" />
      <div className="char-stage-scanlines" />
      <motion.div
        className="char-stage-content"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      >
        <div className="char-stage-eyebrow">{eyebrow}</div>
        <h2 className="char-stage-name">
          {first} <span className="accent">{last}</span>
        </h2>
        <p className="char-stage-quote">&quot;{quote}&quot;</p>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "var(--text-muted)",
            marginTop: 14,
          }}
        >
          {archetype}
        </div>
      </motion.div>
    </div>
  );
}
