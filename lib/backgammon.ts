// Tavla (Backgammon) Game Logic
// Board: 24 points, index 0-23
// White moves from point 23 → 0 (home: 0-5)
// Black moves from point 0 → 23 (home: 18-23)

export type Color = "white" | "black";

export interface Point {
  count: number;
  color: Color | null;
}

export interface GameState {
  board: Point[];       // 24 points
  bar: Record<Color, number>;    // taşlar bar'da
  borneOff: Record<Color, number>; // kazanılan taşlar
  currentPlayer: Color;
  dice: number[];
  diceUsed: boolean[];
  phase: "rolling" | "moving" | "gameover";
  winner: Color | null;
  moveHistory: string[];
}

export interface Move {
  from: number | "bar";
  to: number | "off";
  dieValue: number;
}

export function createInitialBoard(): Point[] {
  const board: Point[] = Array(24).fill(null).map(() => ({ count: 0, color: null }));

  // Standard backgammon setup
  // White: moves 23→0, home: 0-5
  board[23] = { count: 2, color: "white" };
  board[12] = { count: 5, color: "white" };
  board[7]  = { count: 3, color: "white" };
  board[5]  = { count: 5, color: "white" };

  // Black: moves 0→23, home: 18-23
  board[0]  = { count: 2, color: "black" };
  board[11] = { count: 5, color: "black" };
  board[16] = { count: 3, color: "black" };
  board[18] = { count: 5, color: "black" };

  return board;
}

export function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    bar: { white: 0, black: 0 },
    borneOff: { white: 0, black: 0 },
    currentPlayer: "white",
    dice: [],
    diceUsed: [],
    phase: "rolling",
    winner: null,
    moveHistory: [],
  };
}

export function applyDice(state: GameState, dice: [number, number]): GameState {
  const diceValues = dice[0] === dice[1]
    ? [dice[0], dice[0], dice[0], dice[0]]  // doubles: 4 moves
    : [dice[0], dice[1]];

  return {
    ...state,
    dice: diceValues,
    diceUsed: diceValues.map(() => false),
    phase: "moving",
  };
}

function homeRange(color: Color): [number, number] {
  return color === "white" ? [0, 5] : [18, 23];
}

function isHome(point: number, color: Color): boolean {
  const [lo, hi] = homeRange(color);
  return point >= lo && point <= hi;
}

function direction(color: Color): number {
  return color === "white" ? -1 : 1;
}

function allInHome(state: GameState, color: Color): boolean {
  if (state.bar[color] > 0) return false;
  const [lo, hi] = homeRange(color);
  for (let i = 0; i < 24; i++) {
    if (i < lo || i > hi) {
      if (state.board[i].color === color && state.board[i].count > 0) return false;
    }
  }
  return true;
}

export function getValidMoves(state: GameState, color: Color): Move[] {
  const moves: Move[] = [];
  const unusedDice = state.dice.filter((_, i) => !state.diceUsed[i]);
  const uniqueDice = [...new Set(unusedDice)];

  // Bar'da taş varsa önce oradan oyna
  if (state.bar[color] > 0) {
    for (const die of uniqueDice) {
      const targetPoint = color === "white"
        ? 24 - die       // white: bar girer 24-die (index 0-5 için 24-6=18...24-1=23)
        : die - 1;       // black: bar girer die-1 (index 0-5 için 0...5)

      if (targetPoint >= 0 && targetPoint < 24) {
        const target = state.board[targetPoint];
        if (target.color === null || target.color === color || target.count <= 1) {
          moves.push({ from: "bar", to: targetPoint, dieValue: die });
        }
      }
    }
    return moves;
  }

  const canBearOff = allInHome(state, color);

  for (let from = 0; from < 24; from++) {
    const point = state.board[from];
    if (point.color !== color || point.count === 0) continue;

    for (const die of uniqueDice) {
      const to = from + direction(color) * die;

      if (to >= 0 && to < 24) {
        const target = state.board[to];
        if (target.color === null || target.color === color || target.count <= 1) {
          moves.push({ from, to, dieValue: die });
        }
      } else if (canBearOff) {
        if (color === "white" && to < 0) {
          if (to === -1) {
            // Exact bear-off: die moves piece exactly off
            moves.push({ from, to: "off", dieValue: die });
          } else {
            // Higher die: only valid if no pieces at higher-indexed home points
            let hasHigher = false;
            for (let p = from + 1; p <= 5; p++) {
              if (state.board[p].color === color && state.board[p].count > 0) {
                hasHigher = true; break;
              }
            }
            if (!hasHigher) {
              moves.push({ from, to: "off", dieValue: die });
            }
          }
        } else if (color === "black" && to >= 24) {
          if (to === 24) {
            // Exact bear-off
            moves.push({ from, to: "off", dieValue: die });
          } else {
            // Higher die: only valid if no pieces at higher-indexed home points
            let hasHigher = false;
            for (let p = from - 1; p >= 18; p--) {
              if (state.board[p].color === color && state.board[p].count > 0) {
                hasHigher = true; break;
              }
            }
            if (!hasHigher) {
              moves.push({ from, to: "off", dieValue: die });
            }
          }
        }
      }
    }
  }

  // Deduplicate
  const seen = new Set<string>();
  return moves.filter(m => {
    const key = `${m.from}-${m.to}-${m.dieValue}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function applyMove(state: GameState, move: Move): GameState {
  const newBoard = state.board.map(p => ({ ...p }));
  const newBar = { ...state.bar };
  const newBorneOff = { ...state.borneOff };
  const color = state.currentPlayer;
  const opponent: Color = color === "white" ? "black" : "white";

  // Remove from source
  if (move.from === "bar") {
    newBar[color]--;
  } else {
    newBoard[move.from].count--;
    if (newBoard[move.from].count === 0) {
      newBoard[move.from].color = null;
    }
  }

  // Place on target
  if (move.to === "off") {
    newBorneOff[color]++;
  } else {
    const target = newBoard[move.to];
    if (target.color === opponent && target.count === 1) {
      // Hit! Send to bar
      newBar[opponent]++;
      newBoard[move.to] = { count: 1, color };
    } else {
      newBoard[move.to] = { count: target.count + 1, color };
    }
  }

  // Mark die as used
  const newDiceUsed = [...state.diceUsed];
  const dieIndex = state.dice.findIndex((d, i) => d === move.dieValue && !newDiceUsed[i]);
  if (dieIndex !== -1) newDiceUsed[dieIndex] = true;

  const moveStr = `${color}: ${move.from === "bar" ? "BAR" : move.from} → ${move.to === "off" ? "OFF" : move.to} (🎲${move.dieValue})`;

  const newState: GameState = {
    ...state,
    board: newBoard,
    bar: newBar,
    borneOff: newBorneOff,
    dice: state.dice,
    diceUsed: newDiceUsed,
    moveHistory: [...state.moveHistory, moveStr],
  };

  // Check win
  if (newBorneOff[color] === 15) {
    return { ...newState, phase: "gameover", winner: color };
  }

  // Check if all dice used or no more moves
  const allUsed = newDiceUsed.every(Boolean);
  if (allUsed) {
    return endTurn(newState);
  }

  // Check if any moves remain
  const remainingMoves = getValidMoves(newState, color);
  if (remainingMoves.length === 0) {
    return endTurn(newState);
  }

  return newState;
}

function endTurn(state: GameState): GameState {
  const nextPlayer: Color = state.currentPlayer === "white" ? "black" : "white";
  return {
    ...state,
    currentPlayer: nextPlayer,
    dice: [],
    diceUsed: [],
    phase: "rolling",
  };
}

export function skipTurn(state: GameState): GameState {
  return endTurn(state);
}

export function formatPoint(point: number): string {
  return (point + 1).toString();
}
