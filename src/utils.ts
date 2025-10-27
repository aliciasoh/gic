import { SeatRef } from "./types.js";
import { SEAT_MESSAGES } from "./messages.js";

/**
 * Convert a numeric row index (0-based) to its corresponding letter.
 * Example: 0 → "A", 1 → "B", 25 → "Z".
 */
export function indexToRowLetter(idx: number): string {
  return String.fromCharCode("A".charCodeAt(0) + idx);
}

/**
 * Convert a row letter ('A'–'Z') to its 0-based row index.
 * Throws if the input is not a valid letter within 0–25 (A–Z).
 */
export function rowLetterToIndex(letter: string): number {
  const idx = letter.toUpperCase().charCodeAt(0) - "A".charCodeAt(0);
  if (idx < 0 || idx > 25) {
    throw new Error(SEAT_MESSAGES.INVALID_ROW_LETTER);
  }
  return idx;
}

/**
 * Convert an internal SeatRef (rowIndex + colIndex) to a string like "A03".
 * - rowIndex is turned into a letter via indexToRowLetter().
 * - colIndex is 0-based, so we add 1 and pad to 2 digits.
 */
export function formatSeat(ref: SeatRef): string {
  return (
    indexToRowLetter(ref.rowIndex) +
    (ref.colIndex + 1).toString().padStart(2, "0")
  );
}

/**
 * Parse a user's seat code (e.g. "B03" or "  c 7  ") into a SeatRef.
 *
 * Valid example inputs:
 *  - "A01"
 *  - "C10"
 *  - " B  7 "
 *
 * Rules:
 * - Row must be A–Z (case-insensitive).
 * - Seat number must be 1–50.
 * - Returns a 0-based SeatRef.
 * - Throws a descriptive error from messages.ts if invalid.
 */
export function parseSeatCode(code: string): SeatRef {
  const m = /^\s*([A-Z])\s*(\d{1,2})\s*$/.exec(code.toUpperCase());
  if (!m) {
    throw new Error(SEAT_MESSAGES.INVALID_SEAT_CODE);
  }

  const rowIndex = rowLetterToIndex(m[1]);
  const colIndex = parseInt(m[2], 10) - 1;

  if (colIndex < 0 || colIndex >= 50) {
    throw new Error(SEAT_MESSAGES.SEAT_NUMBER_OUT_OF_RANGE);
  }

  return { rowIndex, colIndex };
}
