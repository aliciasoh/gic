import { BookingStore } from "../../src/booking.js";
import { createPlan, defaultAllocate } from "../../src/seating.js";

describe("BookingStore", () => {
  test("available counts empty seats correctly", () => {
    const plan = createPlan(2, 3); // 6 seats
    const store = new BookingStore("Film", plan);

    expect(store.available).toBe(6);

    const res = defaultAllocate(plan, 2);
    store.confirm("GIC9999", res.seats);

    expect(store.available).toBe(4);
  });

  test("nextId increments with GIC prefix and zero-padding", () => {
    const plan = createPlan(1, 1);
    const store = new BookingStore("X", plan);
    expect(store.nextId()).toBe("GIC0001");
    expect(store.nextId()).toBe("GIC0002");
  });

  test("confirm saves booking and marks the plan", () => {
    const plan = createPlan(1, 4);
    const store = new BookingStore("Y", plan);

    const res = defaultAllocate(plan, 2);
    const id = store.nextId();
    store.confirm(id, res.seats);

    const list = store.list();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(id);
    expect(list[0].count).toBe(2);

    // seats are booked in the grid
    for (const s of res.seats) {
      expect(plan.grid[s.rowIndex][s.colIndex]).toBe("booked");
    }
  });
});
