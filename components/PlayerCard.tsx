"use client";
import React from "react";
import { Color } from "@/lib/backgammon";

interface PlayerCardProps {
  color: Color;
  isActive: boolean;
  borneOff: number;
  bar: number;
  isRolling: boolean;
}

export default function PlayerCard({ color, isActive, borneOff, bar, isRolling }: PlayerCardProps) {
  const isCyan = color === "white";
  const accentColor = isCyan ? "#00d4ff" : "#a855f7";
  const label = isCyan ? "AI-CYAN" : "AI-PURPLE";
  const direction = isCyan ? "23 → 0" : "0 → 23";
  const homeLabel = isCyan ? "Ev: 0-5" : "Ev: 18-23";

  return (
    <div
      style={{
        background: isActive
          ? `linear-gradient(135deg, ${accentColor}15, ${accentColor}08)`
          : "rgba(10,10,30,0.5)",
        border: `1px solid ${isActive ? accentColor : accentColor + "33"}`,
        boxShadow: isActive
          ? `0 0 20px ${accentColor}33, 0 0 40px ${accentColor}11`
          : "none",
        borderRadius: 8,
        padding: "16px",
        transition: "all 0.3s",
        width: "100%",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: `radial-gradient(circle at 35% 35%, #fff8, ${accentColor})`,
            boxShadow: isActive ? `0 0 12px ${accentColor}` : "none",
            flexShrink: 0,
          }}
        />
        <div>
          <div
            style={{
              color: accentColor,
              fontWeight: "bold",
              fontSize: 14,
              letterSpacing: 2,
              textShadow: isActive ? `0 0 8px ${accentColor}` : "none",
            }}
          >
            {label}
          </div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.65)", letterSpacing: 1 }}>
            {direction} · {homeLabel}
          </div>
        </div>

        {isActive && (
          <div
            style={{
              marginLeft: "auto",
              fontSize: 10,
              color: accentColor,
              letterSpacing: 1,
              animation: "pulse 1s infinite",
            }}
          >
            {isRolling ? "⚛ ROLLING" : "● TURN"}
          </div>
        )}
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 12 }}>
        <div
          style={{
            flex: 1,
            background: "rgba(0,0,0,0.3)",
            borderRadius: 4,
            padding: "8px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 20,
              fontWeight: "bold",
              color: accentColor,
              textShadow: `0 0 10px ${accentColor}`,
            }}
          >
            {borneOff}
          </div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.75)", letterSpacing: 1 }}>
            KAZANILAN
          </div>
        </div>

        <div
          style={{
            flex: 1,
            background: "rgba(0,0,0,0.3)",
            borderRadius: 4,
            padding: "8px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 20,
              fontWeight: "bold",
              color: bar > 0 ? "#ff6060" : "rgba(255,255,255,0.3)",
            }}
          >
            {bar}
          </div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.75)", letterSpacing: 1 }}>
            BAR'DA
          </div>
        </div>

        <div
          style={{
            flex: 1,
            background: "rgba(0,0,0,0.3)",
            borderRadius: 4,
            padding: "8px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 20,
              fontWeight: "bold",
              color: "rgba(255,255,255,0.5)",
            }}
          >
            {15 - borneOff}
          </div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.75)", letterSpacing: 1 }}>
            KALAN
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div
        style={{
          marginTop: 10,
          height: 4,
          background: "rgba(255,255,255,0.1)",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${(borneOff / 15) * 100}%`,
            background: `linear-gradient(90deg, ${accentColor}88, ${accentColor})`,
            boxShadow: `0 0 6px ${accentColor}`,
            transition: "width 0.3s ease",
          }}
        />
      </div>
      <div style={{ fontSize: 9, color: "rgba(255,255,255,0.55)", marginTop: 3 }}>
        {Math.round((borneOff / 15) * 100)}% tamamlandı
      </div>
    </div>
  );
}
