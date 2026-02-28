"use client";
import React from "react";

interface SpeedControlProps {
  speed: number;
  onSpeedChange: (speed: number) => void;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  isRunning: boolean;
}

const SPEED_VALUES = [0.5, 1, 2, 5, 10];
const SPEED_LABELS: Record<number, string> = {
  0.5: "0.5x",
  1: "1x",
  2: "2x",
  5: "5x",
  10: "MAX",
};

export default function SpeedControl({
  speed,
  onSpeedChange,
  isPaused,
  onPause,
  onResume,
  isRunning,
}: SpeedControlProps) {
  const sliderIndex = SPEED_VALUES.indexOf(speed);

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const idx = parseInt(e.target.value);
    onSpeedChange(SPEED_VALUES[idx]);
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "10px 16px",
        background: "rgba(10,10,30,0.6)",
        border: "1px solid rgba(0,212,255,0.15)",
        borderRadius: 8,
      }}
    >
      {/* Pause/Resume */}
      {isRunning && (
        <button
          onClick={isPaused ? onResume : onPause}
          style={{
            background: isPaused
              ? "linear-gradient(135deg, rgba(0,212,255,0.2), rgba(168,85,247,0.2))"
              : "rgba(255,60,60,0.15)",
            border: `1px solid ${isPaused ? "rgba(0,212,255,0.5)" : "rgba(255,60,60,0.4)"}`,
            color: isPaused ? "#00d4ff" : "#ff6060",
            padding: "6px 16px",
            borderRadius: 6,
            cursor: "pointer",
            fontFamily: "monospace",
            fontSize: 12,
            letterSpacing: 1,
            transition: "all 0.2s",
            minWidth: 80,
          }}
        >
          {isPaused ? "▶ DEVAM" : "⏸ DURAKLAT"}
        </button>
      )}

      {/* Speed label */}
      <div style={{ fontSize: 11, color: "rgba(0,212,255,0.6)", letterSpacing: 1, minWidth: 40 }}>
        HIZ: <span style={{ color: "#00d4ff", fontWeight: "bold" }}>{SPEED_LABELS[speed]}</span>
      </div>

      {/* Slider */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1 }}>
        <span style={{ fontSize: 9, color: "rgba(255,255,255,0.3)" }}>YAVAŞ</span>
        <input
          type="range"
          min={0}
          max={SPEED_VALUES.length - 1}
          step={1}
          value={sliderIndex === -1 ? 1 : sliderIndex}
          onChange={handleSlider}
          style={{
            flex: 1,
            accentColor: "#00d4ff",
            cursor: "pointer",
            height: 4,
          }}
        />
        <span style={{ fontSize: 9, color: "rgba(255,255,255,0.3)" }}>HIZLI</span>
      </div>

      {/* Speed dots */}
      <div style={{ display: "flex", gap: 4 }}>
        {SPEED_VALUES.map((s) => (
          <div
            key={s}
            onClick={() => onSpeedChange(s)}
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: speed === s ? "#00d4ff" : "rgba(0,212,255,0.2)",
              boxShadow: speed === s ? "0 0 8px #00d4ff" : "none",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          />
        ))}
      </div>
    </div>
  );
}
