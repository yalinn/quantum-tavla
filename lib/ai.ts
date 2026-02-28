// Heuristic AI for Backgammon
// Priority: Hit > Escape > Build prime > Bear off > Advance

import { GameState, Move, Color, getValidMoves } from "./backgammon";

function scoreMove(state: GameState, move: Move, color: Color): number {
  let score = 0;
  const opponent: Color = color === "white" ? "black" : "white";

  if (move.to === "off") {
    score += 1000;
    return score;
  }

  const toIndex = move.to as number;
  const targetPoint = state.board[toIndex];

  // Hit opponent blot
  if (targetPoint.color === opponent && targetPoint.count === 1) {
    score += 500;
    const opponentHomeCenter = opponent === "white" ? 2 : 21;
    const distance = Math.abs(toIndex - opponentHomeCenter);
    score += distance * 5;
  }

  // Build a prime (stack your own point)
  if (targetPoint.color === color) {
    if (targetPoint.count === 1) score += 30;
    else if (targetPoint.count === 2) score += 10;
    else if (targetPoint.count >= 3) score += 2;
  }

  // Moving from bar has urgency
  if (move.from === "bar") {
    score += 200;
  }

  // Advance towards home
  if (color === "white") {
    score += (23 - toIndex) * 2;
  } else {
    score += toIndex * 2;
  }

  // Escape blot
  if (typeof move.from === "number") {
    const sourceAfter = state.board[move.from].count - 1;
    if (sourceAfter === 0) score += 5;
  }

  // Penalize leaving a blot
  if (targetPoint.color === null || targetPoint.count === 0) {
    const attackerDir = color === "white" ? 1 : -1;
    let blotRisk = 0;
    for (let die = 1; die <= 6; die++) {
      const attackFrom = toIndex + attackerDir * die;
      if (attackFrom >= 0 && attackFrom < 24) {
        const attackPoint = state.board[attackFrom];
        if (attackPoint.color === opponent && attackPoint.count >= 1) {
          blotRisk += 15;
        }
      }
    }
    score -= blotRisk;
  }

  return score;
}

export function chooseBestMove(state: GameState, color: Color): Move | null {
  const validMoves = getValidMoves(state, color);
  if (validMoves.length === 0) return null;

  let bestMove = validMoves[0];
  let bestScore = -Infinity;

  for (const move of validMoves) {
    const score = scoreMove(state, move, color);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

export function getAIDelay(speed: number): number {
  // speed: 0.5 → 2000ms, 1 → 1000ms, 2 → 500ms, 5 → 200ms, 10 → 50ms
  return Math.max(50, Math.round(1000 / speed));
}
