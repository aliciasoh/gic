import { Booking, SeatRef, SeatingPlan } from "./types.js";
import { applyBooking } from "./seating.js";

// BookingStore class, which acts as the in-memory booking database and ID generator for the cinema system.
export class BookingStore {
  // Counter for generating unique booking IDs
  private _counter = 0;
  // Tracking all confirmed bookings
  // Stores them in a private _bookings array
  private _bookings: Booking[] = [];
  constructor(private title: string, private plan: SeatingPlan) {}
  get available(): number {
    let free = 0;
    for (let r = 0; r < this.plan.rows; r++)
      for (let c = 0; c < this.plan.cols; c++)
        if (this.plan.grid[r][c] === "empty") free++;
    return free;
  }
  nextId(): string {
    this._counter += 1;
    return `GIC${String(this._counter).padStart(4, "0")}`;
  }
  confirm(id: string, seats: SeatRef[]) {
    applyBooking(this.plan, seats);
    this._bookings.push({
      id,
      seats,
      count: seats.length,
      movieTitle: this.title,
    });
  }
  // Returns a read-only list of all bookings
  list(): Booking[] {
    return [...this._bookings];
  }
}
