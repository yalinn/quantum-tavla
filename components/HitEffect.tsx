"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface Props {
  x: number;
  y: number;
  victimColor: "white" | "black";
  onComplete: () => void;
}

const COLORS = {
  white: { main: "#00d4ff", bright: "#e0f9ff", mid: "#0ea5e9", blast: "rgba(0,212,255,0.22)" },
  black: { main: "#a855f7", bright: "#f3e8ff", mid: "#7c3aed", blast: "rgba(168,85,247,0.22)" },
};

function sv(i: number, o: number) {
  return ((i * 137 + o * 31) % 100) / 100;
}

export default function HitEffect({ x, y, victimColor, onComplete }: Props) {
  const c = COLORS[victimColor];
  const doneRef = useRef(false);
  const done = () => { if (!doneRef.current) { doneRef.current = true; onComplete(); } };

  useEffect(() => {
    const id = setTimeout(done, 500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const SPARKS = 8;
  const sparks = Array.from({ length: SPARKS }, (_, i) => {
    const angle = (i / SPARKS) * 2 * Math.PI;
    const dist = 28 + sv(i, 6) * 32;
    return {
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      size: 4 + Math.round(sv(i, 7) * 5),
      delay: sv(i, 8) * 0.04,
    };
  });

  return (
    <div style={{ position: "fixed", left: x, top: y, zIndex: 10000, pointerEvents: "none" }}>

      {/* Blast wave */}
      <motion.div
        style={{
          position: "absolute",
          width: 40, height: 40, borderRadius: "50%",
          background: `radial-gradient(circle, ${c.blast} 40%, transparent 70%)`,
          left: -20, top: -20,
        }}
        initial={{ scale: 0.5, opacity: 1 }}
        animate={{ scale: 5.5, opacity: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
      />

      {/* Core flash */}
      <motion.div
        style={{
          position: "absolute",
          width: 32, height: 32, borderRadius: "50%",
          background: `radial-gradient(circle, #fff 20%, ${c.main} 55%, transparent 78%)`,
          left: -16, top: -16,
          boxShadow: `0 0 24px ${c.main}, 0 0 48px ${c.main}88`,
        }}
        initial={{ scale: 0.5, opacity: 1 }}
        animate={{ scale: 4.5, opacity: 0 }}
        transition={{ duration: 0.30, ease: "easeOut" }}
      />

      {/* Shockwave ring */}
      <motion.div
        style={{
          position: "absolute", width: 32, height: 32, borderRadius: "50%",
          border: `3px solid ${c.main}`, left: -16, top: -16,
          boxShadow: `0 0 10px ${c.main}`,
        }}
        initial={{ scale: 1, opacity: 1 }}
        animate={{ scale: 6, opacity: 0 }}
        transition={{ duration: 0.40, ease: "easeOut" }}
        onAnimationComplete={done}
      />

      {/* Second ring */}
      <motion.div
        style={{
          position: "absolute", width: 24, height: 24, borderRadius: "50%",
          border: `2px solid ${c.mid}`, left: -12, top: -12,
        }}
        initial={{ scale: 1, opacity: 0.7 }}
        animate={{ scale: 7, opacity: 0 }}
        transition={{ duration: 0.46, ease: "easeOut", delay: 0.06 }}
      />

      {/* Sparks */}
      {sparks.map((p, i) => (
        <motion.div
          key={i}
          style={{
            position: "absolute",
            width: p.size, height: p.size, borderRadius: "50%",
            background: i % 2 === 0 ? "#fff" : c.main,
            boxShadow: `0 0 6px ${c.main}`,
            left: -p.size / 2, top: -p.size / 2,
          }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: p.dx, y: p.dy, opacity: 0, scale: 0.1 }}
          transition={{ duration: 0.32, ease: "easeOut", delay: p.delay }}
        />
      ))}
    </div>
  );
}
