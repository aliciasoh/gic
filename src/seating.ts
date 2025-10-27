import { AllocationResult, SeatRef, SeatingPlan } from "./types.js";

// Returns true if the seat [r,c] is currently empty.
function isEmpty(plan: SeatingPlan, r: number, c: number): boolean {
  return plan.grid[r][c] === "empty";
}

/**
 * Find the best starting column for a contiguous segment of length `need` in `rowIndex`,
 * where "best" means the segment whose center is closest to the absolute center of the row.
 *
 * If no such segment exists, returns -1.
 *
 * Example:
 *  - If there are 10 seats (0..9), the absolute center is at 4.5.
 *  - For a needed length of 4, a segment [3..6] has center 4.5 (perfect).
 */
function bestSegmentStartInRow(
  plan: SeatingPlan,
  rowIndex: number,
  need: number
): number {
  const cols = plan.cols;
  let bestStart = -1,
    bestDist = Number.POSITIVE_INFINITY;

  // 0-based "center" coordinate of the row; works for even/odd seat counts.
  const absoluteCenter = (cols - 1) / 2;

  // Sliding window over the row to find contiguous runs of empties.
  let run = 0;
  for (let c = 0; c < cols; c++) {
    if (isEmpty(plan, rowIndex, c)) run++;
    else run = 0;

    // When we have a run of at least `need`, we can propose a segment.
    if (run >= need) {
      const start = c - need + 1;
      const end = c;
      const center = (start + end) / 2;
      const dist = Math.abs(center - absoluteCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestStart = start;
      }
    }
  }
  return bestStart;
}

/**
 * Allocate up to `remaining` seats in a single row.
 *
 * Strategy:
 * - If a `startCol` is provided, try to allocate `remaining` seats contiguously from that column.
 * - Otherwise, pick the middle-most contiguous block of length `remaining`.
 * - If a full block of `remaining` can't be found, we degrade gracefully:
 *   try shorter contiguous lengths down to 1, still choosing the most centered block.
 *
 * Returns the list of seat references allocated in this row (may be empty).
 * Does NOT modify the plan; purely computes the proposed seats.
 */
function allocateInRow(
  plan: SeatingPlan,
  rowIndex: number,
  remaining: number,
  startCol?: number
): SeatRef[] {
  const result: SeatRef[] = [];
  if (remaining <= 0) return result;

  // Prefer explicit startCol; otherwise find the best centered segment.
  let start = startCol ?? bestSegmentStartInRow(plan, rowIndex, remaining);

  // If the full-length block isn't available, try smaller blocks (still centered).
  if (start === -1) {
    for (let k = Math.min(remaining, plan.cols); k >= 1; k--) {
      const s = bestSegmentStartInRow(plan, rowIndex, k);
      if (s !== -1) {
        start = s;
        remaining = k;
        break;
      }
    }
  }

  if (start === -1) return result;

  // Collect a contiguous run from `start`, stopping if we hit a booked seat.
  for (let c = start; c < start + remaining; c++) {
    if (!isEmpty(plan, rowIndex, c)) break;
    result.push({ rowIndex, colIndex: c });
  }
  return result;
}

/**
 * DEFAULT allocation rule.
 *
 * Start at the furthest row (A → rowIndex 0) and move toward the screen (increasing row index),
 * attempting to place the entire group in the most centered contiguous block of each row.
 * If a row can't fit everyone, it allocates what it can (best centered),
 * then overflows to the next (closer) row.
 *
 * Returns AllocationResult with all seats for this booking (may be fewer than `count`
 * if insufficient availability upstream—callers typically check availability first).
 */
export function defaultAllocate(
  plan: SeatingPlan,
  count: number
): AllocationResult {
  const seats: SeatRef[] = [];
  let rem = count;

  for (let r = 0; r < plan.rows && rem > 0; r++) {
    const chunk = allocateInRow(plan, r, rem);
    seats.push(...chunk);
    rem -= chunk.length;
  }
  return { seats };
}

/**
 * CUSTOM START allocation rule.
 *
 * Given an explicit starting seat (row, col):
 *  1) Fill ALL empty seats in THAT ROW to the RIGHT of (and including) the start column.
 *     - This skips booked seats (i.e., not necessarily contiguous).
 *  2) If still not enough, overflow TOWARD THE SCREEN (increasing row index),
 *     using the same "best centered contiguous block" heuristic as defaultAllocate.
 *
 * Like defaultAllocate, this function is pure: it does not mutate the plan.
 */
export function allocateFromStart(
  plan: SeatingPlan,
  start: SeatRef,
  count: number
): AllocationResult {
  const seats: SeatRef[] = [];
  let rem = count;

  // Step 1: same row, to the right (skip booked).
  for (let c = start.colIndex; c < plan.cols && rem > 0; c++) {
    if (isEmpty(plan, start.rowIndex, c)) {
      seats.push({ rowIndex: start.rowIndex, colIndex: c });
      rem--;
    }
  }

  // Step 2: overflow toward the screen (increasing row index).
  for (let r = start.rowIndex + 1; r < plan.rows && rem > 0; r++) {
    const chunk = allocateInRow(plan, r, rem);
    seats.push(...chunk);
    rem -= chunk.length;
  }

  return { seats };
}

/**
 * Apply a booking to the plan by marking the given seats as "booked".
 * (This mutates the SeatingPlan.)
 */
export function applyBooking(plan: SeatingPlan, seats: SeatRef[]) {
  for (const s of seats) plan.grid[s.rowIndex][s.colIndex] = "booked";
}

/**
 * Create a new empty seating plan with the given number of rows and columns.
 * All seats start as "empty".
 */
export function createPlan(rows: number, cols: number): SeatingPlan {
  return {
    rows,
    cols,
    grid: Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => "empty" as const)
    ),
  };
}
