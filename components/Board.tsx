"use client";
import React, { forwardRef } from "react";
import { GameState, Color } from "@/lib/backgammon";

interface BoardProps {
  gameState: GameState;
  /** Hide one piece at this source location (flying piece) */
  hideSourcePoint?: number | "bar-white" | "bar-black" | null;
  /** Hide the victim piece at this board point (during hit effect) */
  hideVictimAt?: number | null;
  /** Points where a piece moved FROM this turn — shown with subtle highlight */
  sourceHighlights?: number[];
}

const PIECE_COLORS = {
  white: { fill: "#00d4ff", glow: "rgba(0,212,255,0.8)", border: "#67e8f9" },
  black: { fill: "#a855f7", glow: "rgba(168,85,247,0.8)", border: "#d8b4fe" },
};

function PieceDisc({ color }: { color: Color }) {
  const c = PIECE_COLORS[color];
  return (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: "50%",
        background: `radial-gradient(circle at 35% 35%, ${c.border}, ${c.fill})`,
        boxShadow: `0 0 8px ${c.glow}, 0 0 16px ${c.glow}40`,
        border: `2px solid ${c.border}`,
        flexShrink: 0,
      }}
    />
  );
}

interface PointColumnProps {
  pointIndex: number;
  count: number;
  color: Color | null;
  isTop: boolean;
  hideOne?: boolean;
  isSourceHighlight?: boolean;
}

function PointColumn({ pointIndex, count, color, isTop, hideOne, isSourceHighlight }: PointColumnProps) {
  const displayCount = hideOne && count > 0 ? count - 1 : count;
  const displayColor = displayCount > 0 ? color : null;

  return (
    <div
      style={{
        width: 42,
        display: "flex",
        flexDirection: isTop ? "column" : "column-reverse",
        alignItems: "center",
        position: "relative",
        gap: 2,
        minHeight: 200,
      }}
    >
      {/* Triangle */}
      <div
        style={{
          position: "absolute",
          [isTop ? "top" : "bottom"]: 0,
          left: 0, right: 0, height: "100%",
          clipPath: isTop
            ? "polygon(50% 85%, 0% 0%, 100% 0%)"
            : "polygon(50% 15%, 0% 100%, 100% 100%)",
          background:
            pointIndex % 2 === 0
              ? "linear-gradient(to bottom, rgba(0,212,255,0.25), rgba(0,212,255,0.05))"
              : "linear-gradient(to bottom, rgba(168,85,247,0.25), rgba(168,85,247,0.05))",
        }}
      />

      {/* Source highlight overlay */}
      {isSourceHighlight && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,212,255,0.07)",
            boxShadow: "inset 0 0 14px rgba(0,212,255,0.14)",
            borderRadius: 3,
            border: "1px solid rgba(0,212,255,0.18)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}

      {/* Point number */}
      <div
        style={{
          position: "absolute",
          [isTop ? "bottom" : "top"]: -18,
          fontSize: 9,
          color: "rgba(255,255,255,0.3)",
          width: "100%",
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        {pointIndex + 1}
      </div>

      {/* Pieces */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: isTop ? "column" : "column-reverse",
          alignItems: "center",
          gap: 2,
          paddingTop: isTop ? 4 : 0,
          paddingBottom: isTop ? 0 : 4,
        }}
      >
        {displayColor && displayCount > 0 &&
          Array.from({ length: Math.min(displayCount, 5) }).map((_, i) => (
            <PieceDisc key={i} color={displayColor} />
          ))
        }
        {displayCount > 5 && displayColor && (
          <div
            style={{
              width: 32, height: 16, borderRadius: 8,
              background: PIECE_COLORS[displayColor].fill,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, fontWeight: "bold", color: "#fff",
            }}
          >
            +{displayCount - 5}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Board renders the backgammon board.
 * The forwarded ref points to the container div — callers use
 * getBoundingClientRect() + getPointCoords() from lib/boardCoords.ts
 * to compute animation coordinates.
 */
const Board = forwardRef<HTMLDivElement, BoardProps>(
  ({ gameState, hideSourcePoint, hideVictimAt, sourceHighlights }, ref) => {
    const { board, bar, borneOff } = gameState;

    const hideSource = (idx: number) => hideSourcePoint === idx;
    const hideSourceBar = (which: "white" | "black") =>
      hideSourcePoint === `bar-${which}`;
    const hideVictim = (idx: number) => hideVictimAt === idx;
    const isHighlighted = (idx: number) => sourceHighlights?.includes(idx) ?? false;

    // Top row: points 12–23 left to right
    const topPoints = Array.from({ length: 12 }, (_, i) => i + 12);
    // Bottom row: points 11–0 left to right
    const bottomPoints = Array.from({ length: 12 }, (_, i) => 11 - i);

    return (
      <div
        ref={ref}
        style={{
          background: "linear-gradient(135deg, #0a0a1a, #0d1b2a)",
          border: "2px solid rgba(0,212,255,0.3)",
          boxShadow: "0 0 30px rgba(0,212,255,0.15), 0 0 60px rgba(168,85,247,0.1)",
          borderRadius: 8,
          padding: "24px 8px",
          display: "inline-flex",
          flexDirection: "column",
          gap: 0,
          userSelect: "none",
          position: "relative",
        }}
      >
        {/* ── TOP ROW ── points 12–23 */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
          {/* Left 6: points 12–17 */}
          <div style={{ display: "flex", gap: 2 }}>
            {topPoints.slice(0, 6).map((pi) => (
              <PointColumn
                key={pi}
                pointIndex={pi}
                count={board[pi].count}
                color={board[pi].color}
                isTop
                hideOne={hideSource(pi) || hideVictim(pi)}
                isSourceHighlight={isHighlighted(pi)}
              />
            ))}
          </div>

          {/* Bar — black pieces (top half) */}
          <div
            style={{
              width: 48, minHeight: 200,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "flex-start",
              gap: 4, padding: "4px 0",
              borderLeft: "1px solid rgba(0,212,255,0.15)",
              borderRight: "1px solid rgba(0,212,255,0.15)",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "center" }}>
              {Array.from({
                length: hideSourceBar("black") ? Math.max(0, bar.black - 1) : bar.black,
              }).map((_, i) => <PieceDisc key={i} color="black" />)}
            </div>
          </div>

          {/* Right 6: points 18–23 */}
          <div style={{ display: "flex", gap: 2 }}>
            {topPoints.slice(6).map((pi) => (
              <PointColumn
                key={pi}
                pointIndex={pi}
                count={board[pi].count}
                color={board[pi].color}
                isTop
                hideOne={hideSource(pi) || hideVictim(pi)}
                isSourceHighlight={isHighlighted(pi)}
              />
            ))}
          </div>

          {/* Borne off: black */}
          <div
            style={{
              width: 52, minHeight: 200,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "flex-start",
              gap: 3, padding: "4px 6px", marginLeft: 6,
              border: "1px solid rgba(168,85,247,0.3)", borderRadius: 4,
            }}
          >
            <div style={{ fontSize: 9, color: "rgba(168,85,247,0.6)", marginBottom: 2 }}>OFF</div>
            {Array.from({ length: Math.min(borneOff.black, 8) }).map((_, i) => (
              <PieceDisc key={i} color="black" />
            ))}
            {borneOff.black > 8 && (
              <div style={{ fontSize: 11, color: "#a855f7" }}>+{borneOff.black - 8}</div>
            )}
          </div>
        </div>

        {/* ── MIDDLE DIVIDER ── */}
        <div
          style={{
            height: 20, margin: "4px 0",
            background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.1), rgba(168,85,247,0.1), transparent)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <div style={{ fontSize: 10, color: "rgba(0,212,255,0.4)", letterSpacing: 3 }}>
            ◈ QUANTUM TAVLA ◈
          </div>
        </div>

        {/* ── BOTTOM ROW ── points 11–0 */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2 }}>
          {/* Left 6: points 11–6 */}
          <div style={{ display: "flex", gap: 2 }}>
            {bottomPoints.slice(0, 6).map((pi) => (
              <PointColumn
                key={pi}
                pointIndex={pi}
                count={board[pi].count}
                color={board[pi].color}
                isTop={false}
                hideOne={hideSource(pi) || hideVictim(pi)}
                isSourceHighlight={isHighlighted(pi)}
              />
            ))}
          </div>

          {/* Bar — white pieces (bottom half) */}
          <div
            style={{
              width: 48, minHeight: 200,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "flex-end",
              gap: 4, padding: "4px 0",
              borderLeft: "1px solid rgba(0,212,255,0.15)",
              borderRight: "1px solid rgba(0,212,255,0.15)",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column-reverse", gap: 4, alignItems: "center" }}>
              {Array.from({
                length: hideSourceBar("white") ? Math.max(0, bar.white - 1) : bar.white,
              }).map((_, i) => <PieceDisc key={i} color="white" />)}
            </div>
          </div>

          {/* Right 6: points 5–0 */}
          <div style={{ display: "flex", gap: 2 }}>
            {bottomPoints.slice(6).map((pi) => (
              <PointColumn
                key={pi}
                pointIndex={pi}
                count={board[pi].count}
                color={board[pi].color}
                isTop={false}
                hideOne={hideSource(pi) || hideVictim(pi)}
                isSourceHighlight={isHighlighted(pi)}
              />
            ))}
          </div>

          {/* Borne off: white */}
          <div
            style={{
              width: 52, minHeight: 200,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "flex-end",
              gap: 3, padding: "4px 6px", marginLeft: 6,
              border: "1px solid rgba(0,212,255,0.3)", borderRadius: 4,
            }}
          >
            {borneOff.white > 8 && (
              <div style={{ fontSize: 11, color: "#00d4ff" }}>+{borneOff.white - 8}</div>
            )}
            {Array.from({ length: Math.min(borneOff.white, 8) }).map((_, i) => (
              <PieceDisc key={i} color="white" />
            ))}
            <div style={{ fontSize: 9, color: "rgba(0,212,255,0.6)", marginTop: 2 }}>OFF</div>
          </div>
        </div>
      </div>
    );
  }
);

Board.displayName = "Board";
export default Board;
