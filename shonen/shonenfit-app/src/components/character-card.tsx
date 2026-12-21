"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, MotionValue, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

type CardStat = { label: string; val: number; w: string };

type Props = {
  href: string;
  image: string;
  name: string;
  accent: string;
  glow: string;
  archetype: string;
  tagline: string;
  series: string;
  universe: string;
  duration: string;
  intensity: string;
  stats: CardStat[];
  index?: number;
  onSelect?: () => void;
};

export default function CharacterCard({
  href,
  image,
  name,
  accent,
  glow,
  archetype,
  tagline,
  series,
  universe,
  duration,
  intensity,
  stats,
  index = 0,
  onSelect,
}: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  // mouse-based 3D tilt
  const rotateX = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const glareX = useTransform(rotateY, [-12, 12], ["0%", "100%"]);
  const glareY = useTransform(rotateX, [-12, 12], ["0%", "100%"]);
  const glareGradient: MotionValue<string> = useTransform(
    [glareX, glareY] as MotionValue<string>[],
    ([gx, gy]: string[]) =>
      `radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.18) 0%, transparent 35%)`,
  );

  function handleMove(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 18; // rotateY
    const rx = -(py - 0.5) * 18; // rotateX
    rotateY.set(ry);
    rotateX.set(rx);
  }
  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  // Split name so the last word becomes the accent
  const parts = name.split(" ");
  const last = parts.pop();
  const first = parts.join(" ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link
        ref={ref}
        href={href}
        className="char-card"
        onClick={(event) => {
          if (
            !onSelect ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          ) {
            return;
          }
          event.preventDefault();
          onSelect();
        }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ ["--card-accent" as any]: accent, ["--card-glow" as any]: glow }}
      >
        <motion.div
          className="char-card-inner"
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        >
          <div className="char-img-wrap">
            {/* Using plain img for Next 16 compatibility on client */}
            <img src={image} alt={name} />
          </div>
          <div className="char-overlay" />
          <div className="char-glow-ring" />
          <div className="char-universe-tag">{universe.toUpperCase()}</div>
          <div className="char-cta">
            <ArrowRight size={16} strokeWidth={2.5} />
          </div>
          <div className="char-content">
            <div className="char-badge">{tagline}</div>
            <div className="char-name">
              {first} <span className="accent">{last}</span>
            </div>
            <div className="char-archetype">{archetype} · {series}</div>
            <div className="char-stat-row">
              <div className="char-stat">
                DURATION
                <strong>{duration}</strong>
              </div>
              <div className="char-stat">
                INTENSITY
                <strong style={{ color: accent }}>{intensity}</strong>
              </div>
              <div className="char-stat">
                POWER
                <strong>{stats[0]?.val ?? 90}<span style={{ color: accent }}>/100</span></strong>
              </div>
            </div>
          </div>
          {/* Glare layer */}
          <motion.div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 5,
              pointerEvents: "none",
              background: glareGradient,
              mixBlendMode: "screen",
            }}
          />
        </motion.div>
      </Link>
    </motion.div>
  );
}
