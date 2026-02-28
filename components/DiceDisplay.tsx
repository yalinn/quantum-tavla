"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface DiceDisplayProps {
  dice: number[];
  diceUsed: boolean[];
  isRolling: boolean;
  currentPlayer: "white" | "black";
}

const DOT_POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[25, 25], [75, 75]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[25, 25], [75, 25], [25, 75], [75, 75]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[25, 20], [75, 20], [25, 50], [75, 50], [25, 80], [75, 80]],
};

function DieFace({
  value,
  used,
  isRolling,
  color,
}: {
  value: number;
  used: boolean;
  isRolling: boolean;
  color: string;
}) {
  const dots = DOT_POSITIONS[value] || [];

  return (
    <motion.div
      animate={
        isRolling
          ? { rotate: [0, 90, 180, 270, 360], scale: [1, 1.1, 1] }
          : { rotate: 0, scale: 1 }
      }
      transition={{ duration: 0.5, repeat: isRolling ? Infinity : 0 }}
      style={{
        width: 56,
        height: 56,
        borderRadius: 10,
        background: used
          ? "rgba(30,30,50,0.5)"
          : `linear-gradient(135deg, ${color}22, ${color}11)`,
        border: `2px solid ${used ? "rgba(255,255,255,0.1)" : color}`,
        boxShadow: used
          ? "none"
          : `0 0 12px ${color}66, 0 0 24px ${color}33`,
        position: "relative",
        opacity: used ? 0.35 : 1,
        cursor: "default",
      }}
    >
      {dots.map(([x, y], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: used ? "rgba(255,255,255,0.2)" : color,
            boxShadow: used ? "none" : `0 0 6px ${color}`,
            left: `${x}%`,
            top: `${y}%`,
            transform: "translate(-50%, -50%)",
          }}
        />
      ))}
    </motion.div>
  );
}

export default function DiceDisplay({
  dice,
  diceUsed,
  isRolling,
  currentPlayer,
}: DiceDisplayProps) {
  const color = currentPlayer === "white" ? "#00d4ff" : "#a855f7";
  const playerLabel = currentPlayer === "white" ? "AI-CYAN" : "AI-PURPLE";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div style={{ fontSize: 10, color, letterSpacing: 2, marginBottom: 2 }}>
        {isRolling ? "⚛ QUANTUM ROLLING..." : `${playerLabel} DICE`}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <AnimatePresence mode="wait">
          {isRolling ? (
            <motion.div
              key="rolling"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: "flex", gap: 8 }}
            >
              {[0, 1].map((i) => (
                <DieFace key={i} value={6} used={false} isRolling={true} color={color} />
              ))}
            </motion.div>
          ) : dice.length > 0 ? (
            <motion.div
              key="result"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              style={{ display: "flex", gap: 8 }}
            >
              {dice.map((d, i) => (
                <DieFace
                  key={i}
                  value={d}
                  used={diceUsed[i] ?? false}
                  isRolling={false}
                  color={color}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              style={{ display: "flex", gap: 8 }}
            >
              {[0, 1].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 10,
                    border: "2px dashed rgba(255,255,255,0.1)",
                    background: "rgba(10,10,30,0.5)",
                  }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
