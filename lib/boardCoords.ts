/**
 * Mathematical coordinate system for the backgammon board.
 * Requires only the board container's DOMRect — no per-point DOM refs.
 *
 * Board layout (measured from container border-box):
 *   border:   2px
 *   padding:  24px top/bottom, 8px left/right
 *   Point columns: 42px wide, 2px gap
 *   Left group (6 cols):  6*42 + 5*2 = 262px
 *   Bar: 48px  (flex gap 2px before and after)
 *   Right group (6 cols): 262px
 *   Off area: marginLeft 6 + flex gap 2 = 8px gap, width 52px
 *   Piece disc: 32px diameter, inner column padding 4px
 */

const BORDER     = 2;
const PAD_H      = 8;   // left/right padding
const PAD_V      = 24;  // top/bottom padding
const POINT_W    = 42;
const POINT_GAP  = 2;
const FLEX_GAP   = 2;
const BAR_W      = 48;
const PIECE_SIZE = 32;
const PIECE_PAD  = 4;   // inner padding at column edge

const LEFT_START = BORDER + PAD_H; // 10
const LEFT_GROUP_TOTAL = 6 * POINT_W + 5 * POINT_GAP; // 262
const BAR_X = LEFT_START + LEFT_GROUP_TOTAL + FLEX_GAP + BAR_W / 2; // 298
const RIGHT_START = LEFT_START + LEFT_GROUP_TOTAL + FLEX_GAP + BAR_W + FLEX_GAP; // 324
const OFF_GAP = FLEX_GAP + 6; // 8 (flex gap + marginLeft)
const OFF_CENTER_X = RIGHT_START + LEFT_GROUP_TOTAL + OFF_GAP + 26; // 620

/** X offset (from boardRect.left) of the center of column col (0-11) */
function colCenterX(col: number): number {
  if (col < 6) {
    return LEFT_START + col * (POINT_W + POINT_GAP) + POINT_W / 2;
  }
  return RIGHT_START + (col - 6) * (POINT_W + POINT_GAP) + POINT_W / 2;
}

export type PointKey =
  | number                // 0-23
  | "bar-white"
  | "bar-black"
  | "white-off"
  | "black-off";

/**
 * Returns viewport coordinates {x, y} for a given point/bar/off location.
 * boardRect must be the result of boardContainerEl.getBoundingClientRect().
 */
export function getPointCoords(
  point: PointKey,
  boardRect: DOMRect,
): { x: number; y: number } {
  // Y anchors: center of first piece in top/bottom columns
  const topY    = boardRect.top    + BORDER + PAD_V + PIECE_PAD + PIECE_SIZE / 2;
  const bottomY = boardRect.bottom - BORDER - PAD_V - PIECE_PAD - PIECE_SIZE / 2;

  if (point === "bar-white") {
    return { x: boardRect.left + BAR_X, y: bottomY };
  }
  if (point === "bar-black") {
    return { x: boardRect.left + BAR_X, y: topY };
  }
  if (point === "white-off") {
    return { x: boardRect.left + OFF_CENTER_X, y: bottomY };
  }
  if (point === "black-off") {
    return { x: boardRect.left + OFF_CENTER_X, y: topY };
  }

  // Numeric point 0-23
  // Column mapping:
  //   top row (12-23):   col = point - 12   (12→0, 23→11)
  //   bottom row (0-11): col = 11 - point   (11→0, 0→11)
  const col   = point >= 12 ? point - 12 : 11 - point;
  const isTop = point >= 12;

  return {
    x: boardRect.left + colCenterX(col),
    y: isTop ? topY : bottomY,
  };
}
