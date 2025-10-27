import { applyBooking } from "./seating.js";
// BookingStore class, which acts as the in-memory booking database and ID generator for the cinema system.
export class BookingStore {
    constructor(title, plan) {
        this.title = title;
        this.plan = plan;
        // Counter for generating unique booking IDs
        this._counter = 0;
        // Tracking all confirmed bookings
        // Stores them in a private _bookings array
        this._bookings = [];
    }
    get available() {
        let free = 0;
        for (let r = 0; r < this.plan.rows; r++)
            for (let c = 0; c < this.plan.cols; c++)
                if (this.plan.grid[r][c] === "empty")
                    free++;
        return free;
    }
    nextId() {
        this._counter += 1;
        return `GIC${String(this._counter).padStart(4, "0")}`;
    }
    confirm(id, seats) {
        applyBooking(this.plan, seats);
        this._bookings.push({
            id,
            seats,
            count: seats.length,
            movieTitle: this.title,
        });
    }
    // Returns a read-only list of all bookings
    list() {
        return [...this._bookings];
    }
}
