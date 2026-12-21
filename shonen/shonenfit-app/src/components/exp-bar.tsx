"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type Props = {
  totalExp: number;
  floor: number;
  ceil: number; // Infinity for top rank
  pct: number; // 0–100
  grade: string;
};

export default function ExpBar({ totalExp, floor, ceil, pct, grade }: Props) {
  const [animatedPct, setAnimatedPct] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setAnimatedPct(pct), 200);
    return () => clearTimeout(t);
  }, [pct]);

  const toNext = ceil === Infinity ? 0 : Math.max(0, ceil - totalExp);

  return (
    <div className="exp-bar-wrap">
      <div className="exp-bar-head">
        <span>
          Current Tier · <strong style={{ color: "var(--text-primary)" }}>{grade}</strong>
        </span>
        <span className="exp-val">{totalExp.toLocaleString()} EXP</span>
      </div>
      <div className="exp-bar">
        <motion.div
          className="exp-bar-fill"
          initial={{ width: 0 }}
          animate={{ width: `${animatedPct}%` }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <div className="exp-bar-foot">
        <span>
          {floor.toLocaleString()} → {ceil === Infinity ? "∞" : ceil.toLocaleString()}
        </span>
        <span>
          {toNext === 0 ? "PEAK TIER REACHED" : `${toNext.toLocaleString()} EXP TO NEXT RANK`}
        </span>
      </div>
    </div>
  );
}
