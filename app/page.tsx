"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useGameStore } from "@/lib/store";
import { motion } from "framer-motion";

const QUANTUM_SERVICE_URL = "http://localhost:8000";

export default function HomePage() {
  const router = useRouter();
  const { quantumMode, setQuantumMode, ibmAvailable, setIbmAvailable, startGame } = useGameStore();

  useEffect(() => {
    fetch(`${QUANTUM_SERVICE_URL}/ibm-status`)
      .then(r => r.json())
      .then(d => setIbmAvailable(d.quantum_available))
      .catch(() => setIbmAvailable(false));
  }, [setIbmAvailable]);

  const handleStart = () => {
    startGame();
    router.push("/game");
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div className="quantum-bg" />
      <div className="scan-line" />

      {Array.from({ length: 18 }).map((_, i) => (
        <motion.div
          key={i}
          style={{
            position: "fixed",
            width: i % 3 === 0 ? 3 : 2,
            height: i % 3 === 0 ? 3 : 2,
            borderRadius: "50%",
            background: i % 2 === 0 ? "#00d4ff" : "#a855f7",
            left: `${(i * 37 + 5) % 95}%`,
            top: `${(i * 53 + 10) % 90}%`,
            boxShadow: `0 0 6px ${i % 2 === 0 ? "#00d4ff" : "#a855f7"}`,
          }}
          animate={{ y: [0, -20, 0], opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i * 0.3 }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          padding: "48px 56px",
          background: "rgba(10,10,30,0.85)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(0,212,255,0.2)",
          boxShadow: "0 0 40px rgba(0,212,255,0.1), 0 0 80px rgba(168,85,247,0.05)",
          borderRadius: 16,
          maxWidth: 480,
          width: "90vw",
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center" }}>
          <motion.div
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ fontSize: 11, letterSpacing: 6, color: "rgba(0,212,255,0.5)", marginBottom: 8 }}
          >
            IBM QUANTUM POWERED
          </motion.div>
          <h1
            style={{
              fontSize: 48,
              fontWeight: 900,
              margin: 0,
              letterSpacing: 4,
              background: "linear-gradient(135deg, #00d4ff, #a855f7)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              lineHeight: 1,
            }}
          >
            QUANTUM
          </h1>
          <h1
            style={{
              fontSize: 48,
              fontWeight: 900,
              margin: 0,
              letterSpacing: 8,
              color: "#e2e8f0",
              textShadow: "0 0 20px rgba(255,255,255,0.1)",
            }}
          >
            TAVLA
          </h1>
          <div
            style={{
              width: "100%",
              height: 1,
              background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.5), rgba(168,85,247,0.5), transparent)",
              marginTop: 12,
            }}
          />
        </div>

        <div style={{ textAlign: "center", color: "rgba(255,255,255,0.4)", fontSize: 12, lineHeight: 1.7 }}>
          AI vs AI · Hadamard Quantum Dice
          <br />
          <span style={{ color: "rgba(0,212,255,0.4)" }}>6-qubit devre</span> ile gerçek kuantum rastgeleliği
        </div>

        {/* Mode selector */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 10, color: "rgba(0,212,255,0.5)", letterSpacing: 2, textAlign: "center" }}>
            ZAR MODU
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {(["simulator", "quantum"] as const).map((mode) => {
              const isSelected = quantumMode === mode;
              const isDisabled = mode === "quantum" && !ibmAvailable;
              const label = mode === "simulator" ? "⚛ Simülatör" : "⚡ IBM Cloud";
              const sub = mode === "simulator" ? "Qiskit Aer" : ibmAvailable ? "Gerçek Kuantum" : "Token gerekli";
              const color = mode === "simulator" ? "#00d4ff" : "#fbbf24";

              return (
                <button
                  key={mode}
                  disabled={isDisabled}
                  onClick={() => setQuantumMode(mode)}
                  style={{
                    flex: 1,
                    padding: "12px 8px",
                    background: isSelected ? `${color}18` : "rgba(10,10,30,0.5)",
                    border: `1px solid ${isSelected ? color : isDisabled ? "rgba(255,255,255,0.05)" : color + "44"}`,
                    borderRadius: 8,
                    cursor: isDisabled ? "not-allowed" : "pointer",
                    transition: "all 0.2s",
                    opacity: isDisabled ? 0.4 : 1,
                    boxShadow: isSelected ? `0 0 16px ${color}33` : "none",
                  }}
                >
                  <div style={{ color: isSelected ? color : "rgba(255,255,255,0.4)", fontSize: 13, fontWeight: "bold", fontFamily: "monospace" }}>
                    {label}
                  </div>
                  <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, marginTop: 3 }}>{sub}</div>
                </button>
              );
            })}
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleStart}
          style={{
            width: "100%",
            padding: "16px",
            background: "linear-gradient(135deg, rgba(0,212,255,0.2), rgba(168,85,247,0.2))",
            border: "1px solid rgba(0,212,255,0.6)",
            borderRadius: 10,
            cursor: "pointer",
            fontFamily: "monospace",
            fontSize: 16,
            fontWeight: "bold",
            letterSpacing: 4,
            color: "#00d4ff",
            textTransform: "uppercase",
            boxShadow: "0 0 20px rgba(0,212,255,0.2)",
            textShadow: "0 0 10px rgba(0,212,255,0.8)",
          }}
        >
          <motion.span animate={{ opacity: [1, 0.7, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
            ▶ OYUNU BAŞLAT
          </motion.span>
        </motion.button>

        <div style={{ fontSize: 9, color: "rgba(255,255,255,0.15)", textAlign: "center", letterSpacing: 1 }}>
          quantum-service: localhost:8000 · game: localhost:3000
        </div>
      </motion.div>
    </main>
  );
}
