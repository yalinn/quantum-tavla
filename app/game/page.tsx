"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/lib/store";
import { useGameEngine } from "@/lib/useGameEngine";
import { Color, Move } from "@/lib/backgammon";
import { getPointCoords, PointKey } from "@/lib/boardCoords";
import Board from "@/components/Board";
import DiceDisplay from "@/components/DiceDisplay";
import QuantumLog from "@/components/QuantumLog";
import PlayerCard from "@/components/PlayerCard";
import SpeedControl from "@/components/SpeedControl";
import AnimatedPiece from "@/components/AnimatedPiece";
import HitEffect from "@/components/HitEffect";
import SpawnEffect from "@/components/SpawnEffect";

// ── Countdown Arc ──────────────────────────────────────────────────────────

function CountdownArc({ countdown, total }: { countdown: number; total: number }) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const progress = total > 0 ? Math.max(0, countdown / total) : 0;
  const dashOffset = circ * (1 - progress);
  const seconds = (countdown / 1000).toFixed(1);

  return (
    <div style={{ position: "relative", width: 48, height: 48, flexShrink: 0 }}>
      <svg width={48} height={48} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={24} cy={24} r={r}
          fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={3}
        />
        <circle
          cx={24} cy={24} r={r}
          fill="none"
          stroke={progress > 0.3 ? "rgba(0,212,255,0.65)" : "rgba(168,85,247,0.65)"}
          strokeWidth={3}
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.2s linear, stroke 0.4s" }}
        />
      </svg>
      <div
        style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 9, fontFamily: "monospace",
          color: progress > 0.3 ? "#00d4ff" : "#a855f7",
          transition: "color 0.4s",
        }}
      >
        {seconds}s
      </div>
    </div>
  );
}

// ── Dice Roll Controls ─────────────────────────────────────────────────────

function DiceRollControls({
  manualDice,
  onSetManualDice,
  onRoll,
  canRoll,
  isRolling,
  countdown,
  countdownTotal,
}: {
  manualDice: boolean;
  onSetManualDice: (v: boolean) => void;
  onRoll: () => void;
  canRoll: boolean;
  isRolling: boolean;
  countdown: number | null;
  countdownTotal: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 16px",
        background: "rgba(10,10,30,0.6)",
        border: "1px solid rgba(0,212,255,0.15)",
        borderRadius: 8,
      }}
    >
      {/* Mode radio buttons */}
      <div style={{ fontSize: 10, color: "rgba(0,212,255,0.5)", letterSpacing: 1, whiteSpace: "nowrap" }}>
        ZAR MODU
      </div>

      {(["auto", "manual"] as const).map((mode) => {
        const isSelected = (mode === "manual") === manualDice;
        const label = mode === "auto" ? "⚡ Otomatik" : "🎲 Manuel";
        return (
          <button
            key={mode}
            onClick={() => onSetManualDice(mode === "manual")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              background: isSelected ? "rgba(0,212,255,0.12)" : "rgba(10,10,30,0.5)",
              border: `1px solid ${isSelected ? "rgba(0,212,255,0.6)" : "rgba(255,255,255,0.1)"}`,
              borderRadius: 6,
              cursor: "pointer",
              fontFamily: "monospace",
              fontSize: 11,
              color: isSelected ? "#00d4ff" : "rgba(255,255,255,0.4)",
              letterSpacing: 1,
              transition: "all 0.15s",
              boxShadow: isSelected ? "0 0 10px rgba(0,212,255,0.2)" : "none",
            }}
          >
            {/* Radio dot */}
            <span
              style={{
                display: "inline-block",
                width: 8, height: 8,
                borderRadius: "50%",
                border: `2px solid ${isSelected ? "#00d4ff" : "rgba(255,255,255,0.25)"}`,
                background: isSelected ? "#00d4ff" : "transparent",
                flexShrink: 0,
                boxShadow: isSelected ? "0 0 6px #00d4ff" : "none",
                transition: "all 0.15s",
              }}
            />
            {label}
          </button>
        );
      })}

      <div style={{ flex: 1 }} />

      {/* Countdown arc — visible while waiting to roll */}
      {countdown !== null && !isRolling && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, opacity: 0.9 }}>
          <CountdownArc countdown={Math.max(0, countdown)} total={countdownTotal} />
          <div
            style={{
              fontSize: 9, color: "rgba(255,255,255,0.3)",
              fontFamily: "monospace", letterSpacing: 1,
              textAlign: "right", lineHeight: 1.4,
            }}
          >
            {manualDice ? "BUTON\nAKTİF" : "ZAR\nATILIYOR"}
          </div>
        </div>
      )}

      {/* Roll button */}
      <button
        disabled={!canRoll}
        onClick={onRoll}
        style={{
          padding: "7px 20px",
          background: canRoll
            ? "linear-gradient(135deg, rgba(0,212,255,0.25), rgba(168,85,247,0.25))"
            : "rgba(255,255,255,0.04)",
          border: `1px solid ${canRoll ? "rgba(0,212,255,0.7)" : "rgba(255,255,255,0.1)"}`,
          borderRadius: 6,
          cursor: canRoll ? "pointer" : "not-allowed",
          fontFamily: "monospace",
          fontSize: 12,
          letterSpacing: 2,
          color: canRoll ? "#00d4ff" : "rgba(255,255,255,0.2)",
          transition: "all 0.2s",
          boxShadow: canRoll ? "0 0 14px rgba(0,212,255,0.35)" : "none",
          whiteSpace: "nowrap",
        }}
      >
        {isRolling ? "⚛ ATILIYOR..." : "🎲 ZAR AT"}
      </button>
    </div>
  );
}

// ── Types ──────────────────────────────────────────────────────────────────

interface AnimStep {
  /** [from, ...intermediates, to] — for simple moves this is just [from, to] */
  waypoints: { x: number; y: number }[];
  stepIndex: number;
  color: Color;
  /** Source location key used to hide the flying piece from the board. */
  hideSource: number | "bar-white" | "bar-black";
  /** Board index of victim if a hit occurs, otherwise null */
  hitAt: number | null;
  destIsOff: boolean;
  /** True when re-entering from bar — triggers spawn effect on arrival */
  isBarEntry: boolean;
}

// ── Helper ─────────────────────────────────────────────────────────────────

function moveToPointKey(move: Move, color: Color): { fromKey: PointKey; toKey: PointKey } {
  const fromKey: PointKey =
    move.from === "bar"
      ? color === "white" ? "bar-white" : "bar-black"
      : move.from;

  const toKey: PointKey =
    move.to === "off"
      ? color === "white" ? "white-off" : "black-off"
      : move.to;

  return { fromKey, toKey };
}

// ── Component ──────────────────────────────────────────────────────────────

export default function GamePage() {
  const router = useRouter();
  const boardRef = useRef<HTMLDivElement>(null);

  const {
    gameState,
    isRunning,
    isPaused,
    isRolling,
    diceLog,
    speed,
    quantumMode,
    pendingMove,
    moveKey,
    manualDice,
    setSpeed,
    setManualDice,
    triggerManualRoll,
    pauseGame,
    resumeGame,
    resetGame,
    commitPendingMove,
  } = useGameStore();

  const [animStep, setAnimStep] = useState<AnimStep | null>(null);
  const [hitEffect, setHitEffect] = useState<{
    x: number; y: number; victimColor: Color;
  } | null>(null);
  const [spawnEffect, setSpawnEffect] = useState<{
    x: number; y: number; color: Color;
  } | null>(null);

  // Roll button: becomes ready 2s after rolling phase starts (manual mode only)
  const [diceButtonReady, setDiceButtonReady] = useState(false);

  // Source trail: board points where pieces moved FROM during the current turn
  const [moveTrail, setMoveTrail] = useState<number[]>([]);

  // Countdown: ms remaining before next dice roll
  const [countdown, setCountdown] = useState<number | null>(null);

  // Remember last rolled dice so they stay visible during the inter-turn wait
  const [lastDice, setLastDice] = useState<number[]>([]);
  useEffect(() => {
    if (gameState?.dice && gameState.dice.length > 0) {
      setLastDice(gameState.dice);
    }
  }, [gameState?.dice]);

  // Clear move trail when the dice are actually thrown (not just when rolling phase starts)
  useEffect(() => {
    if (isRolling) {
      setMoveTrail([]);
    }
  }, [isRolling]);

  // Countdown timer — ticks while waiting to roll
  const countdownTotal = manualDice ? 2000 : Math.max(800, Math.round(5000 / speed));
  useEffect(() => {
    if (gameState?.phase !== "rolling" || isRolling) {
      setCountdown(null);
      return;
    }
    setCountdown(countdownTotal);
    const id = setInterval(() => {
      setCountdown(prev => prev === null ? null : Math.max(0, prev - 200));
    }, 200);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState?.phase, isRolling, countdownTotal]);

  // Guard against double-firing in StrictMode or re-renders
  const lastPendingRef = useRef<typeof pendingMove>(null);

  useGameEngine();

  useEffect(() => {
    if (!isRunning && !gameState) router.replace("/");
  }, [isRunning, gameState, router]);

  // Activate roll button 2s after rolling phase begins (manual mode only)
  useEffect(() => {
    if (!manualDice || gameState?.phase !== "rolling" || isRolling) {
      setDiceButtonReady(false);
      return;
    }
    const id = setTimeout(() => setDiceButtonReady(true), 2000);
    return () => clearTimeout(id);
  }, [manualDice, gameState?.phase, isRolling]);

  // ── Watch pendingMove → start animation ───────────────────────────────
  useEffect(() => {
    if (!pendingMove || !boardRef.current) return;
    if (pendingMove === lastPendingRef.current) return; // already started
    lastPendingRef.current = pendingMove;

    const gs = gameState;
    if (!gs) {
      commitPendingMove();
      return;
    }

    const rect = boardRef.current.getBoundingClientRect();
    const { move, color } = pendingMove;
    const { fromKey, toKey } = moveToPointKey(move, color);

    const fromCoords = getPointCoords(fromKey, rect);
    const toCoords   = getPointCoords(toKey,   rect);

    // Detect hit: opponent blot at destination
    let hitAt: number | null = null;
    if (move.to !== "off") {
      const dest     = move.to as number;
      const opponent = color === "white" ? "black" : "white";
      if (gs.board[dest]?.color === opponent && gs.board[dest].count === 1) {
        hitAt = dest;
      }
    }

    const hideSource: AnimStep["hideSource"] =
      move.from === "bar"
        ? color === "white" ? "bar-white" : "bar-black"
        : move.from;

    // Track source point for the trail highlight
    if (typeof move.from === "number") {
      const src = move.from;
      setMoveTrail(prev => prev.includes(src) ? prev : [...prev, src]);
    }

    setAnimStep({
      waypoints: [fromCoords, toCoords],
      stepIndex: 0,
      color,
      hideSource,
      hitAt,
      destIsOff: move.to === "off",
      isBarEntry: move.from === "bar",
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingMove]);

  // ── Animation step complete ────────────────────────────────────────────
  const handleStepComplete = useCallback(() => {
    if (!animStep) return;

    const { waypoints, stepIndex, hitAt, color, isBarEntry } = animStep;
    const nextIndex = stepIndex + 1;

    if (nextIndex < waypoints.length - 1) {
      // More waypoints — advance to next step
      setAnimStep({ ...animStep, stepIndex: nextIndex });
      return;
    }

    // Last step done — advance stepIndex so AnimatedPiece unmounts
    const done = { ...animStep, stepIndex: nextIndex };
    const dest = waypoints[waypoints.length - 1];

    if (hitAt !== null) {
      // Hit takes priority: explode, then commit
      const victimColor: Color = color === "white" ? "black" : "white";
      setAnimStep(done);
      setHitEffect({ x: dest.x, y: dest.y, victimColor });
    } else if (isBarEntry) {
      // Bar re-entry: materialize the piece, then commit
      setAnimStep(done);
      setSpawnEffect({ x: dest.x, y: dest.y, color });
    } else {
      setAnimStep(null);
      lastPendingRef.current = null;
      commitPendingMove();
    }
  }, [animStep, commitPendingMove]);

  // ── Hit effect complete ────────────────────────────────────────────────
  const handleHitComplete = useCallback(() => {
    setHitEffect(null);
    setAnimStep(null);
    lastPendingRef.current = null;
    commitPendingMove();
  }, [commitPendingMove]);

  // ── Spawn effect complete ──────────────────────────────────────────────
  const handleSpawnComplete = useCallback(() => {
    setSpawnEffect(null);
    setAnimStep(null);
    lastPendingRef.current = null;
    commitPendingMove();
  }, [commitPendingMove]);

  const handleManualRoll = () => {
    setDiceButtonReady(false);
    triggerManualRoll();
  };

  // Derived rendering flags
  const isAnimating =
    animStep !== null && animStep.stepIndex < animStep.waypoints.length - 1;

  const stepDuration = Math.max(0.06, 0.22 / speed);

  // Hide source piece while flying; hide victim only after piece arrives (hitEffect phase)
  const hideSourcePoint =
    animStep !== null ? animStep.hideSource : undefined;
  const hideVictimAt =
    animStep !== null && animStep.stepIndex >= animStep.waypoints.length - 1
      ? (animStep.hitAt ?? undefined)
      : undefined;

  // ── Early return ───────────────────────────────────────────────────────
  if (!gameState) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="quantum-bg" />
        <div style={{ color: "#00d4ff", fontSize: 14, letterSpacing: 3 }}>YÜKLENIYOR...</div>
      </div>
    );
  }

  const handleReset = () => {
    resetGame();
    router.push("/");
  };

  const moveCount  = gameState.moveHistory.length;
  const isGameOver = gameState.phase === "gameover";

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div className="quantum-bg" />
      <div className="scan-line" />

      {/* ── Flying piece ── */}
      <AnimatePresence>
        {isAnimating && animStep && (
          <AnimatedPiece
            key={`${moveKey}-${animStep.stepIndex}`}
            from={animStep.waypoints[animStep.stepIndex]}
            to={animStep.waypoints[animStep.stepIndex + 1]}
            color={animStep.color}
            isBearingOff={
              animStep.destIsOff &&
              animStep.stepIndex === animStep.waypoints.length - 2
            }
            stepDuration={stepDuration}
            onComplete={handleStepComplete}
          />
        )}
      </AnimatePresence>

      {/* ── Hit explosion ── */}
      <AnimatePresence>
        {hitEffect && (
          <HitEffect
            key={`hit-${hitEffect.x}-${hitEffect.y}-${moveKey}`}
            x={hitEffect.x}
            y={hitEffect.y}
            victimColor={hitEffect.victimColor}
            onComplete={handleHitComplete}
          />
        )}
      </AnimatePresence>

      {/* ── Bar re-entry spawn ── */}
      <AnimatePresence>
        {spawnEffect && (
          <SpawnEffect
            key={`spawn-${moveKey}`}
            x={spawnEffect.x}
            y={spawnEffect.y}
            pieceColor={spawnEffect.color}
            onComplete={handleSpawnComplete}
          />
        )}
      </AnimatePresence>

      {/* ── Header ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 24px",
          background: "rgba(10,10,30,0.8)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(0,212,255,0.1)",
          position: "relative",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span
            style={{
              fontSize: 18, fontWeight: 900, letterSpacing: 4,
              background: "linear-gradient(135deg, #00d4ff, #a855f7)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            QUANTUM TAVLA
          </span>
          <span
            style={{
              fontSize: 10, color: "rgba(0,212,255,0.4)",
              border: "1px solid rgba(0,212,255,0.2)",
              padding: "2px 8px", borderRadius: 4, letterSpacing: 1,
            }}
          >
            {quantumMode === "quantum" ? "⚡ IBM CLOUD" : "⚛ SIMULATOR"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 11 }}>
          <span style={{ color: "rgba(255,255,255,0.3)" }}>
            HAMLE: <span style={{ color: "#00d4ff" }}>{moveCount}</span>
          </span>
          {isPaused && <span style={{ color: "#fbbf24" }}>⏸ DURAKLADI</span>}
          <button
            onClick={handleReset}
            style={{
              background: "rgba(255,60,60,0.1)",
              border: "1px solid rgba(255,60,60,0.3)",
              color: "rgba(255,100,100,0.8)",
              padding: "4px 12px", borderRadius: 6,
              cursor: "pointer", fontFamily: "monospace",
              fontSize: 11, letterSpacing: 1,
            }}
          >
            ✕ SIFIRLA
          </button>
        </div>
      </div>

      {/* ── Main content ── */}
      <div
        style={{
          flex: 1, display: "flex", gap: 16,
          padding: "16px 24px",
          position: "relative", zIndex: 1,
          overflowX: "auto",
        }}
      >
        {/* Left panel */}
        <div style={{ width: 200, flexShrink: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          <PlayerCard
            color="white"
            isActive={gameState.currentPlayer === "white" && !isGameOver}
            borneOff={gameState.borneOff.white}
            bar={gameState.bar.white}
            isRolling={isRolling && gameState.currentPlayer === "white"}
          />
          <div
            style={{
              flex: 1,
              background: "rgba(10,10,30,0.6)",
              border: "1px solid rgba(0,212,255,0.1)",
              borderRadius: 8, padding: "12px",
              overflowY: "auto", maxHeight: 300,
            }}
          >
            <div style={{ fontSize: 9, color: "rgba(0,212,255,0.4)", letterSpacing: 2, marginBottom: 6 }}>
              HAMLE KAYDI
            </div>
            {[...gameState.moveHistory].reverse().slice(0, 30).map((m, i) => (
              <div
                key={i}
                style={{
                  fontSize: 10,
                  color: m.startsWith("white") ? "rgba(0,212,255,0.9)" : "rgba(168,85,247,0.9)",
                  padding: "2px 0",
                  borderBottom: "1px solid rgba(255,255,255,0.03)",
                  fontFamily: "monospace",
                }}
              >
                {m}
              </div>
            ))}
            {gameState.moveHistory.length === 0 && (
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.15)" }}>Henüz hamle yok...</div>
            )}
          </div>
        </div>

        {/* Center: Board + Dice + Controls */}
        <div
          style={{
            flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", gap: 12, minWidth: 0,
          }}
        >
          {/* Turn indicator */}
          <div
            style={{
              fontSize: 10, letterSpacing: 2, height: 16,
              color: gameState.currentPlayer === "white" ? "#00d4ff" : "#a855f7",
            }}
          >
            {!isGameOver && (
              gameState.phase === "rolling"
                ? `⚛ ${gameState.currentPlayer === "white" ? "AI-CYAN" : "AI-PURPLE"} zar atıyor...`
                : isAnimating
                  ? `▶ ${gameState.currentPlayer === "white" ? "AI-CYAN" : "AI-PURPLE"} hamle yapıyor`
                  : `● ${gameState.currentPlayer === "white" ? "AI-CYAN" : "AI-PURPLE"} düşünüyor`
            )}
          </div>

          {/* Board */}
          <Board
            ref={boardRef}
            gameState={gameState}
            hideSourcePoint={hideSourcePoint}
            hideVictimAt={hideVictimAt}
            sourceHighlights={moveTrail}
          />

          {/* Dice — show last roll dimmed during inter-turn wait */}
          <DiceDisplay
            dice={gameState.dice.length > 0 ? gameState.dice : lastDice}
            diceUsed={gameState.dice.length > 0 ? gameState.diceUsed : lastDice.map(() => true)}
            isRolling={isRolling}
            currentPlayer={gameState.currentPlayer}
          />

          {/* Dice roll controls */}
          <div style={{ width: "100%", maxWidth: 600 }}>
            <DiceRollControls
              manualDice={manualDice}
              onSetManualDice={setManualDice}
              onRoll={handleManualRoll}
              canRoll={manualDice && diceButtonReady && !isRolling && gameState.phase === "rolling"}
              isRolling={isRolling}
              countdown={countdown}
              countdownTotal={countdownTotal}
            />
          </div>

          {/* Speed control */}
          <div style={{ width: "100%", maxWidth: 600 }}>
            <SpeedControl
              speed={speed}
              onSpeedChange={setSpeed}
              isPaused={isPaused}
              onPause={pauseGame}
              onResume={resumeGame}
              isRunning={isRunning}
            />
          </div>
        </div>

        {/* Right panel */}
        <div style={{ width: 220, flexShrink: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          <PlayerCard
            color="black"
            isActive={gameState.currentPlayer === "black" && !isGameOver}
            borneOff={gameState.borneOff.black}
            bar={gameState.bar.black}
            isRolling={isRolling && gameState.currentPlayer === "black"}
          />
          <div
            style={{
              flex: 1,
              background: "rgba(10,10,30,0.6)",
              border: "1px solid rgba(168,85,247,0.1)",
              borderRadius: 8, padding: "12px",
            }}
          >
            <QuantumLog logs={diceLog} />
          </div>
        </div>
      </div>

      {/* ── Game Over overlay ── */}
      <AnimatePresence>
        {isGameOver && gameState.winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed", inset: 0,
              background: "rgba(5,5,20,0.92)",
              backdropFilter: "blur(8px)",
              display: "flex", alignItems: "center", justifyContent: "center",
              zIndex: 100,
            }}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              style={{
                background: "rgba(10,10,30,0.95)",
                border: `2px solid ${gameState.winner === "white" ? "#00d4ff" : "#a855f7"}`,
                boxShadow: `0 0 60px ${gameState.winner === "white" ? "rgba(0,212,255,0.4)" : "rgba(168,85,247,0.4)"}`,
                borderRadius: 16, padding: "48px 64px",
                textAlign: "center",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 24,
              }}
            >
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{
                  fontSize: 48, fontWeight: 900, letterSpacing: 4,
                  color: gameState.winner === "white" ? "#00d4ff" : "#a855f7",
                  textShadow: `0 0 30px ${gameState.winner === "white" ? "#00d4ff" : "#a855f7"}`,
                }}
              >
                {gameState.winner === "white" ? "AI-CYAN" : "AI-PURPLE"}
              </motion.div>
              <div style={{ fontSize: 20, color: "#e2e8f0", letterSpacing: 2 }}>KAZANDI! 🏆</div>
              <div style={{ display: "flex", gap: 24, fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
                <div>
                  <div style={{ color: "#00d4ff", fontSize: 24, fontWeight: "bold" }}>{moveCount}</div>
                  <div>toplam hamle</div>
                </div>
                <div>
                  <div style={{ color: "#a855f7", fontSize: 24, fontWeight: "bold" }}>{diceLog.length}</div>
                  <div>quantum zar atışı</div>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleReset}
                style={{
                  padding: "12px 40px",
                  background: "linear-gradient(135deg, rgba(0,212,255,0.2), rgba(168,85,247,0.2))",
                  border: "1px solid rgba(0,212,255,0.5)",
                  borderRadius: 8, cursor: "pointer",
                  fontFamily: "monospace", fontSize: 14, letterSpacing: 3,
                  color: "#00d4ff", marginTop: 8,
                }}
              >
                ↩ YENİDEN OYNA
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
