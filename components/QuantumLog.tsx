"use client";
import React from "react";
import { DiceRollLog } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";

interface QuantumLogProps {
  logs: DiceRollLog[];
}

export default function QuantumLog({ logs }: QuantumLogProps) {
  return (
    <div
      style={{
        width: "100%",
        maxHeight: 300,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      <div
        style={{
          fontSize: 10,
          color: "rgba(0,212,255,0.5)",
          letterSpacing: 2,
          marginBottom: 6,
          textTransform: "uppercase",
        }}
      >
        ⚛ Quantum Dice Log
      </div>

      <AnimatePresence initial={false}>
        {logs.map((log) => {
          const playerColor = log.player === "white" ? "#00d4ff" : "#a855f7";
          const isCloud = log.source.includes("Cloud");

          return (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                background: "rgba(10,10,30,0.6)",
                border: `1px solid ${playerColor}22`,
                borderLeft: `3px solid ${playerColor}`,
                borderRadius: 4,
                padding: "6px 10px",
                fontSize: 11,
                fontFamily: "monospace",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 2,
                }}
              >
                <span style={{ color: playerColor, fontWeight: "bold", fontSize: 10 }}>
                  {log.player === "white" ? "AI-CYAN" : "AI-PURPLE"}
                </span>
                <span
                  style={{
                    fontSize: 9,
                    color: isCloud ? "#fbbf24" : "rgba(0,212,255,0.4)",
                    letterSpacing: 1,
                  }}
                >
                  {isCloud ? "⚡ IBM CLOUD" : "◎ SIM"}
                </span>
              </div>

              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span
                  style={{
                    background: playerColor + "22",
                    border: `1px solid ${playerColor}44`,
                    padding: "2px 8px",
                    borderRadius: 4,
                    color: playerColor,
                    fontSize: 14,
                    fontWeight: "bold",
                  }}
                >
                  {log.die1}
                </span>
                <span style={{ color: "rgba(255,255,255,0.6)" }}>+</span>
                <span
                  style={{
                    background: playerColor + "22",
                    border: `1px solid ${playerColor}44`,
                    padding: "2px 8px",
                    borderRadius: 4,
                    color: playerColor,
                    fontSize: 14,
                    fontWeight: "bold",
                  }}
                >
                  {log.die2}
                </span>
                <span style={{ color: "rgba(255,255,255,0.75)", fontSize: 10, marginLeft: 4 }}>
                  = {log.die1 + log.die2}
                  {log.die1 === log.die2 ? " 🎯 DOUBLE!" : ""}
                </span>
              </div>

              <div
                style={{
                  fontSize: 9,
                  color: "rgba(255,255,255,0.55)",
                  marginTop: 3,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {log.backend} · {log.timestamp}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {logs.length === 0 && (
        <div
          style={{
            color: "rgba(255,255,255,0.15)",
            fontSize: 11,
            textAlign: "center",
            padding: "20px 0",
          }}
        >
          Oyun başladığında zar logları burada görünecek...
        </div>
      )}
    </div>
  );
}
