"use client";
import { useEffect, useRef, useCallback } from "react";
import { useGameStore } from "./store";
import { getValidMoves } from "./backgammon";
import { chooseBestMove } from "./ai";

const QUANTUM_SERVICE_URL = "http://localhost:8000";

async function fetchQuantumDice(mode: "simulator" | "quantum") {
  try {
    const res = await fetch(`${QUANTUM_SERVICE_URL}/roll-dice`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode }),
    });
    if (!res.ok) throw new Error("dice service error");
    return await res.json();
  } catch {
    return {
      die1: Math.ceil(Math.random() * 6),
      die2: Math.ceil(Math.random() * 6),
      circuit_info: "fallback",
      backend: "js-random",
      source: "JS Fallback (quantum service offline)",
      mode,
    };
  }
}

export function useGameEngine() {
  const store = useGameStore();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isProcessingRef = useRef(false);

  const getDelay = useCallback((speed: number) => {
    return Math.max(120, Math.round(1000 / speed));
  }, []);

  const runStep = useCallback(async () => {
    if (isProcessingRef.current) return;

    const state = useGameStore.getState();
    if (!state.gameState || state.isPaused || !state.isRunning) return;
    if (state.gameState.phase === "gameover") return;
    // If a move is pending (animation in progress), do nothing — the scheduling
    // effect will re-fire when pendingMove becomes null (after animation completes)
    if (state.pendingMove) return;

    isProcessingRef.current = true;

    try {
      // ── ROLLING PHASE ─────────────────────────────────────────
      if (state.gameState.phase === "rolling") {
        const { quantumMode, speed, addDiceLog, setIsRolling, applyGameDice, manualDice } = state;

        if (manualDice) {
          // Manual mode: wait for user to click Roll button
          if (!useGameStore.getState().pendingManualRoll) return;
          useGameStore.getState().clearManualRoll();
        } else {
          // Auto mode: pause between turns so the board is visible
          const interTurnDelay = Math.max(800, Math.round(5000 / speed));
          await new Promise(r => setTimeout(r, interTurnDelay));
        }

        setIsRolling(true);
        await new Promise(r => setTimeout(r, 420));

        const result = await fetchQuantumDice(quantumMode);
        setIsRolling(false);

        addDiceLog({
          die1: result.die1,
          die2: result.die2,
          backend: result.backend,
          source: result.source,
          player: state.gameState.currentPlayer,
          timestamp: new Date().toLocaleTimeString("tr-TR"),
        });

        applyGameDice(result.die1, result.die2);
        return;
      }

      // ── MOVING PHASE ──────────────────────────────────────────
      if (state.gameState.phase === "moving") {
        const gs = useGameStore.getState().gameState;
        if (!gs) return;

        const validMoves = getValidMoves(gs, gs.currentPlayer);
        if (validMoves.length === 0) {
          useGameStore.getState().skipCurrentTurn();
          return;
        }

        const move = chooseBestMove(gs, gs.currentPlayer);
        if (!move) {
          useGameStore.getState().skipCurrentTurn();
          return;
        }

        // Set the pending move — game/page.tsx will animate it and call
        // commitPendingMove() when done, which clears pendingMove and triggers
        // the scheduling effect to run the next step.
        useGameStore.getState().setPendingMove({ move, color: gs.currentPlayer });
        // Return immediately — no awaiting. The scheduling effect handles the rest.
        return;
      }
    } finally {
      isProcessingRef.current = false;
    }
  }, [getDelay]);

  useEffect(() => {
    if (!store.isRunning || store.isPaused || !store.gameState) return;
    if (store.gameState.phase === "gameover") return;
    // Do not schedule while an animation is in progress
    if (store.pendingMove) return;

    const schedule = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        runStep().then(schedule);
      }, 80);
    };

    schedule();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [
    store.isRunning,
    store.isPaused,
    store.gameState?.phase,
    store.gameState?.currentPlayer,
    store.gameState?.diceUsed,
    store.pendingMove,
    runStep,
  ]);

  // IBM availability check on mount
  useEffect(() => {
    fetch(`${QUANTUM_SERVICE_URL}/ibm-status`)
      .then(r => r.json())
      .then(d => store.setIbmAvailable(d.quantum_available))
      .catch(() => store.setIbmAvailable(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
