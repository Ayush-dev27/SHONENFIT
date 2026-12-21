"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type Props = {
  ratio: number; // ACWR
  status: "UNDER_TRAINING" | "OPTIMAL" | "HIGH_FATIGUE" | "DANGER_ZONE";
  message: string;
};

const STATUS_COLOR: Record<Props["status"], string> = {
  UNDER_TRAINING: "#2196ff",
  OPTIMAL: "#21d4a8",
  HIGH_FATIGUE: "#ffc857",
  DANGER_ZONE: "#ff2a51",
};

const STATUS_LABEL: Record<Props["status"], string> = {
  UNDER_TRAINING: "Under-Training",
  OPTIMAL: "Optimal",
  HIGH_FATIGUE: "High Fatigue",
  DANGER_ZONE: "Danger Zone",
};

/**
 * Circular fatigue gauge. The ring fills based on the ACWR ratio
 * (clamped 0–2) and changes color with the status tier.
 */
export default function FatigueMeter({ ratio, status, message }: Props) {
  const [animatedRatio, setAnimatedRatio] = useState(0);
  const color = STATUS_COLOR[status];
  const label = STATUS_LABEL[status];

  useEffect(() => {
    const t = setTimeout(() => setAnimatedRatio(ratio), 200);
    return () => clearTimeout(t);
  }, [ratio]);

  // Map ratio 0–2 → 0–360deg
  const clamped = Math.max(0, Math.min(2, animatedRatio));
  const sweep = (clamped / 2) * 360;
  const R = 78;
  const C = 2 * Math.PI * R;
  const filled = (sweep / 360) * C;

  return (
    <div className="fatigue-meter">
      <div className="fatigue-ring">
        <svg width="180" height="180" viewBox="0 0 180 180" style={{ transform: "rotate(-90deg)" }}>
          {/* track */}
          <circle cx="90" cy="90" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          {/* filled arc */}
          <motion.circle
            cx="90"
            cy="90"
            r={R}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${C}`}
            initial={{ strokeDasharray: `0 ${C}` }}
            animate={{ strokeDasharray: `${filled} ${C}` }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            style={{ filter: `drop-shadow(0 0 8px ${color})` }}
          />
          {/* danger tick marks at 0.8 / 1.3 / 1.5 */}
          {[0.8, 1.3, 1.5].map((t) => {
            const angle = (t / 2) * 360 - 90;
            const x1 = 90 + R * Math.cos((angle * Math.PI) / 180);
            const y1 = 90 + R * Math.sin((angle * Math.PI) / 180);
            const x2 = 90 + (R - 12) * Math.cos((angle * Math.PI) / 180);
            const y2 = 90 + (R - 12) * Math.sin((angle * Math.PI) / 180);
            return (
              <line
                key={t}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="2"
              />
            );
          })}
        </svg>
        <div className="fatigue-value">
          <div className="ratio" style={{ color }}>
            {animatedRatio.toFixed(2)}
          </div>
          <div className="label">ACWR RATIO</div>
        </div>
      </div>
      <div className="fatigue-status" style={{ color }}>
        {label}
      </div>
      <p className="fatigue-message">{message}</p>
    </div>
  );
}
