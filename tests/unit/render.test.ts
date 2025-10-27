import {
  createPlan,
  applyBooking,
  defaultAllocate,
} from "../../src/seating.js";
import { renderMap, toKey } from "../../src/render.js";

describe("renderMap", () => {
  test("renders '.' for empty, '#' for booked, 'o' for highlighted", () => {
    const plan = createPlan(2, 5); // rows A,B
    const alloc = defaultAllocate(plan, 2);
    applyBooking(plan, alloc.seats); // book 2 in row A

    // Highlight one of those seats (just to check 'o' wins over '#')
    const highlight = new Set([toKey(alloc.seats[0])]);

    const map = renderMap(plan, highlight);
    expect(map).toContain("S C R E E N");
    expect(map).toMatch(/\nA .*#/); // has some booked in A
    expect(map).toMatch(/\nB .*[\.\s]/); // row B mostly empty
    expect(map).toContain("o"); // highlight shown
  });
});
