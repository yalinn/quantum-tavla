"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Color } from "@/lib/backgammon";

interface Props {
  from: { x: number; y: number };
  to: { x: number; y: number };
  color: Color;
  /** If true, piece fades out at destination (bearing off) */
  isBearingOff?: boolean;
  /** Seconds for this single step */
  stepDuration: number;
  onComplete: () => void;
}

const PIECE_COLORS = {
  white: { fill: "#00d4ff", glow: "rgba(0,212,255,1)", border: "#67e8f9" },
  black: { fill: "#a855f7", glow: "rgba(168,85,247,1)", border: "#d8b4fe" },
};

export default function AnimatedPiece({
  from,
  to,
  color,
  isBearingOff = false,
  stepDuration,
  onComplete,
}: Props) {
  const c = PIECE_COLORS[color];
  const calledRef = useRef(false);

  const safeComplete = () => {
    if (!calledRef.current) {
      calledRef.current = true;
      onComplete();
    }
  };

  // Safety timeout — fires if framer-motion never calls onAnimationComplete
  useEffect(() => {
    const id = setTimeout(safeComplete, (stepDuration + 0.4) * 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepDuration]);

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  // Arc lift proportional to distance, clamped
  const lift = Math.min(60, Math.max(18, dist * 0.38));
  const midX = dx / 2;
  const midY = dy / 2 - lift;

  return (
    <motion.div
      style={{
        position: "fixed",
        left: from.x - 16,
        top: from.y - 16,
        width: 32,
        height: 32,
        zIndex: 9999,
        pointerEvents: "none",
        borderRadius: "50%",
        background: `radial-gradient(circle at 35% 35%, ${c.border}, ${c.fill})`,
        border: `2px solid ${c.border}`,
        boxShadow: `0 0 18px ${c.glow}, 0 0 36px ${c.glow}77`,
      }}
      initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
      animate={{
        x: [0, midX, dx],
        y: [0, midY, dy],
        scale: [1, 1.25, 1],
        opacity: isBearingOff ? [1, 1, 0] : [1, 1, 1],
      }}
      transition={{
        duration: stepDuration,
        times: [0, 0.45, 1],
        ease: "easeInOut",
      }}
      onAnimationComplete={safeComplete}
    />
  );
}
