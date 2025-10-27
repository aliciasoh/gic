export type SeatState = "empty" | "booked";

export interface SeatingPlan {
  rows: number;
  cols: number;
  grid: SeatState[][];
}

export interface SeatRef {
  rowIndex: number;
  colIndex: number;
}

export interface Booking {
  id: string;
  seats: SeatRef[];
  count: number;
  movieTitle: string;
}
export interface AllocationResult {
  seats: SeatRef[];
}
export interface ParsedInit {
  title: string;
  rows: number;
  cols: number;
}
