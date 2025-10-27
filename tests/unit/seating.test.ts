import {
  createPlan,
  defaultAllocate,
  allocateFromStart,
  applyBooking,
} from "../../src/seating.js";
import { toKey } from "../../src/render.js";

function markBooked(
  plan: ReturnType<typeof createPlan>,
  seats: { rowIndex: number; colIndex: number }[]
) {
  for (const s of seats) {
    plan.grid[s.rowIndex][s.colIndex] = "booked";
  }
}

describe("seating allocation", () => {
  test("defaultAllocate starts at A (rowIndex 0) and centers group", () => {
    const plan = createPlan(4, 10); // A..D; A is furthest
    const res = defaultAllocate(plan, 4);
    expect(res.seats).toHaveLength(4);
    // Should all be in row A
    expect(res.seats.every((s) => s.rowIndex === 0)).toBe(true);
  });

  test("defaultAllocate overflows to closer rows when needed", () => {
    const plan = createPlan(2, 3); // rows A (0), B (1)
    // Fill row A entirely
    const first = defaultAllocate(plan, 3);
    markBooked(plan, first.seats);

    const second = defaultAllocate(plan, 2);
    expect(second.seats).toHaveLength(2);
    expect(second.seats.every((s) => s.rowIndex === 1)).toBe(true); // B
  });

  test("allocateFromStart fills to the right skipping booked, then overflows closer", () => {
    const plan = createPlan(2, 6); // A,B ; 6 cols
    // Book some seats in A to create gaps
    markBooked(plan, [{ rowIndex: 0, colIndex: 2 }]); // A3 booked

    const res = allocateFromStart(plan, { rowIndex: 0, colIndex: 1 }, 4);
    // Should take A2, A4, A5, then overflow to B for the last if needed
    expect(res.seats[0]).toEqual({ rowIndex: 0, colIndex: 1 }); // A2
    expect(res.seats[1]).toEqual({ rowIndex: 0, colIndex: 3 }); // A4
    expect(res.seats[2]).toEqual({ rowIndex: 0, colIndex: 4 }); // A5
  });

  test("applyBooking mutates plan grid to booked", () => {
    const plan = createPlan(1, 5);
    const res = defaultAllocate(plan, 3);
    applyBooking(plan, res.seats);
    for (const s of res.seats) {
      expect(plan.grid[s.rowIndex][s.colIndex]).toBe("booked");
    }
  });
});
