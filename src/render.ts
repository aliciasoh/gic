import { SeatingPlan, SeatRef } from "./types.js";
import { indexToRowLetter } from "./utils.js";

// Function to render the cinema seating map
export function renderMap(plan: SeatingPlan, highlight?: Set<string>): string {
  const lines: string[] = [];
  lines.push("  S C R E E N");
  lines.push("  " + "-".repeat(plan.cols * 2 + 1));
  for (let r = plan.rows - 1; r >= 0; r--) {
    const rowSeats: string[] = [];
    for (let c = 0; c < plan.cols; c++) {
      const key = `${r}:${c}`;
      if (highlight?.has(key)) rowSeats.push("o");
      else rowSeats.push(plan.grid[r][c] === "booked" ? "#" : ".");
    }
    lines.push(indexToRowLetter(r) + " " + rowSeats.join(" "));
  }
  lines.push(
    "  " +
      Array.from({ length: plan.cols }, (_, i) => (i + 1).toString()).join(" ")
  );
  return lines.join("\n");
}
export function toKey(s: SeatRef): string {
  return `${s.rowIndex}:${s.colIndex}`;
}
