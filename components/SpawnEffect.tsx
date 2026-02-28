"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface Props {
  x: number;
  y: number;
  pieceColor: "white" | "black";
  onComplete: () => void;
}

const COLORS = {
  white: {
    main: "#00d4ff",
    bright: "#67e8f9",
    glow: "rgba(0,212,255,0.9)",
    particle: "#bae6fd",
    smoke1: "rgba(0,212,255,0.45)",
    smoke2: "rgba(6,182,212,0.28)",
  },
  black: {
    main: "#a855f7",
    bright: "#d8b4fe",
    glow: "rgba(168,85,247,0.9)",
    particle: "#e9d5ff",
    smoke1: "rgba(168,85,247,0.45)",
    smoke2: "rgba(124,58,237,0.28)",
  },
};

function seededVal(i: number, offset: number) {
  return ((i * 173 + offset * 41) % 100) / 100;
}

export default function SpawnEffect({ x, y, pieceColor, onComplete }: Props) {
  const c = COLORS[pieceColor];
  const doneRef = useRef(false);

  const done = () => {
    if (!doneRef.current) { doneRef.current = true; onComplete(); }
  };

  useEffect(() => {
    const id = setTimeout(done, 650);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Converging particles: start outside, fly inward ──
  const PARTS = 10;
  const parts = Array.from({ length: PARTS }, (_, i) => {
    const angle = (i / PARTS) * 2 * Math.PI + seededVal(i, 1) * 0.3;
    const radius = 44 + seededVal(i, 2) * 18;
    return {
      startX: Math.cos(angle) * radius,
      startY: Math.sin(angle) * radius,
      size: 3 + Math.round(seededVal(i, 3) * 4),
      delay: seededVal(i, 4) * 0.06,
    };
  });

  // ── Smoke wisps: rise from below (summoning smoke) ──
  const WISPS = 8;
  const wisps = Array.from({ length: WISPS }, (_, i) => ({
    startDx: (seededVal(i, 5) - 0.5) * 30,
    startDy: 18 + seededVal(i, 6) * 14,      // start slightly below
    endDx: (seededVal(i, 7) - 0.5) * 20,
    endDy: -(10 + seededVal(i, 8) * 20),     // rise upward
    size: 10 + seededVal(i, 9) * 12,
    delay: seededVal(i, 10) * 0.1,
    dur: 0.32 + seededVal(i, 11) * 0.14,
  }));

  return (
    <div style={{ position: "fixed", left: x, top: y, zIndex: 10000, pointerEvents: "none" }}>

      {/* ── Summoning smoke wisps (rise from below) ── */}
      {wisps.map((w, i) => (
        <motion.div
          key={`wisp-${i}`}
          style={{
            position: "absolute",
            width: w.size,
            height: w.size,
            borderRadius: "50%",
            background: `radial-gradient(circle at 40% 40%, ${c.smoke1}, ${c.smoke2}, transparent 70%)`,
            filter: "blur(4px)",
            left: -w.size / 2,
            top: -w.size / 2,
          }}
          initial={{ x: w.startDx, y: w.startDy, scale: 0.3, opacity: 0 }}
          animate={{ x: w.endDx, y: w.endDy, scale: 1.6, opacity: [0, 0.8, 0] }}
          transition={{ duration: w.dur, ease: "easeOut", delay: w.delay }}
        />
      ))}

      {/* ── Contracting ring (quantum summoning circle) ── */}
      <motion.div
        style={{
          position: "absolute",
          width: 32,
          height: 32,
          borderRadius: "50%",
          border: `2px solid ${c.main}`,
          left: -16,
          top: -16,
          boxShadow: `0 0 10px ${c.glow}`,
        }}
        initial={{ scale: 4.5, opacity: 0.8 }}
        animate={{ scale: 1, opacity: 0 }}
        transition={{ duration: 0.28, ease: "easeIn", delay: 0.05 }}
      />

      {/* ── Second contracting ring (slightly delayed) ── */}
      <motion.div
        style={{
          position: "absolute",
          width: 28,
          height: 28,
          borderRadius: "50%",
          border: `1px solid ${c.bright}`,
          left: -14,
          top: -14,
        }}
        initial={{ scale: 3.5, opacity: 0.6 }}
        animate={{ scale: 1, opacity: 0 }}
        transition={{ duration: 0.25, ease: "easeIn", delay: 0.1 }}
      />

      {/* ── Converging particles ── */}
      {parts.map((p, i) => (
        <motion.div
          key={`cp-${i}`}
          style={{
            position: "absolute",
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: i % 3 === 0 ? "#fff" : i % 3 === 1 ? c.main : c.bright,
            boxShadow: `0 0 6px ${c.glow}`,
            left: -p.size / 2,
            top: -p.size / 2,
          }}
          initial={{ x: p.startX, y: p.startY, opacity: 0.9, scale: 1 }}
          animate={{ x: 0, y: 0, opacity: 0, scale: 0.1 }}
          transition={{ duration: 0.22, ease: "easeIn", delay: p.delay }}
        />
      ))}

      {/* ── Materialization flash (at the end of convergence) ── */}
      <motion.div
        style={{
          position: "absolute",
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: `radial-gradient(circle, #fff 20%, ${c.main} 60%, transparent 80%)`,
          left: -16,
          top: -16,
          boxShadow: `0 0 24px ${c.glow}, 0 0 48px ${c.glow}66`,
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.8, 1.1, 1.4, 0], opacity: [0, 1, 0.9, 0.7, 0] }}
        transition={{ duration: 0.35, ease: "easeOut", delay: 0.2, times: [0, 0.3, 0.5, 0.75, 1] }}
        onAnimationComplete={done}
      />

      {/* ── Outer glow pulse ── */}
      <motion.div
        style={{
          position: "absolute",
          width: 32,
          height: 32,
          borderRadius: "50%",
          border: `3px solid ${c.bright}`,
          left: -16,
          top: -16,
          boxShadow: `0 0 14px ${c.glow}, inset 0 0 10px ${c.glow}44`,
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: [0.8, 2.2, 3.5], opacity: [0.9, 0.5, 0] }}
        transition={{ duration: 0.38, ease: "easeOut", delay: 0.22 }}
      />
    </div>
  );
}
