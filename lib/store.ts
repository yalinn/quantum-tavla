"use client";
import { create } from "zustand";
import {
  GameState, Move, Color,
  createInitialState, applyDice, applyMove, getValidMoves, skipTurn,
} from "./backgammon";

export type QuantumMode = "simulator" | "quantum";

export interface DiceRollLog {
  id: number;
  die1: number;
  die2: number;
  backend: string;
  source: string;
  player: string;
  timestamp: string;
}

export interface PendingMove {
  move: Move;
  color: Color;
}

interface GameStore {
  gameState: GameState | null;
  quantumMode: QuantumMode;
  speed: number;
  isRunning: boolean;
  isPaused: boolean;
  isRolling: boolean;
  diceLog: DiceRollLog[];
  logCounter: number;
  ibmAvailable: boolean;

  // Animation
  pendingMove: PendingMove | null;
  moveKey: number;

  // Dice roll control
  /** When true, user must click the Roll button — engine waits for this flag */
  manualDice: boolean;
  /** Set by triggerManualRoll(); cleared by engine after rolling begins */
  pendingManualRoll: boolean;

  setQuantumMode: (mode: QuantumMode) => void;
  setSpeed: (speed: number) => void;
  setManualDice: (v: boolean) => void;
  /** Called by Roll button in the UI */
  triggerManualRoll: () => void;
  /** Called by the engine after it picks up the manual roll trigger */
  clearManualRoll: () => void;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  resetGame: () => void;
  setIbmAvailable: (v: boolean) => void;
  addDiceLog: (entry: Omit<DiceRollLog, "id">) => void;
  setIsRolling: (v: boolean) => void;
  applyGameDice: (d1: number, d2: number) => void;

  /** Game engine calls this to queue an animated move */
  setPendingMove: (pm: PendingMove | null) => void;

  /** Called by game/page after animation completes → applies the move */
  commitPendingMove: () => void;

  /** Skip turn (no valid moves) */
  skipCurrentTurn: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: null,
  quantumMode: "simulator",
  speed: 1,
  isRunning: false,
  isPaused: false,
  isRolling: false,
  diceLog: [],
  logCounter: 0,
  ibmAvailable: false,
  pendingMove: null,
  moveKey: 0,
  manualDice: false,
  pendingManualRoll: false,

  setQuantumMode: (mode) => set({ quantumMode: mode }),
  setSpeed: (speed) => set({ speed }),
  setManualDice: (v) => set({ manualDice: v, pendingManualRoll: false }),
  triggerManualRoll: () => set({ pendingManualRoll: true }),
  clearManualRoll: () => set({ pendingManualRoll: false }),
  setIbmAvailable: (v) => set({ ibmAvailable: v }),
  setIsRolling: (v) => set({ isRolling: v }),
  setPendingMove: (pm) => set({ pendingMove: pm }),

  startGame: () => {
    const initial = createInitialState();
    set({
      gameState: initial,
      isRunning: true,
      isPaused: false,
      diceLog: [],
      pendingMove: null,
      pendingManualRoll: false,
    });
  },

  pauseGame: () => set({ isPaused: true }),
  resumeGame: () => set({ isPaused: false }),

  resetGame: () => set({
    gameState: null,
    isRunning: false,
    isPaused: false,
    isRolling: false,
    diceLog: [],
    pendingMove: null,
    pendingManualRoll: false,
  }),

  addDiceLog: (entry) => set((state) => ({
    diceLog: [{ ...entry, id: state.logCounter + 1 }, ...state.diceLog].slice(0, 20),
    logCounter: state.logCounter + 1,
  })),

  applyGameDice: (d1, d2) => set((state) => {
    if (!state.gameState) return {};
    return { gameState: applyDice(state.gameState, [d1, d2]) };
  }),

  commitPendingMove: () => set((state) => {
    if (!state.pendingMove || !state.gameState) return { pendingMove: null };
    const newGs = applyMove(state.gameState, state.pendingMove.move);
    return { gameState: newGs, pendingMove: null, moveKey: state.moveKey + 1 };
  }),

  skipCurrentTurn: () => set((state) => {
    if (!state.gameState) return {};
    return { gameState: skipTurn(state.gameState) };
  }),
}));
