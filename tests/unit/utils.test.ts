import {
  indexToRowLetter,
  rowLetterToIndex,
  formatSeat,
  parseSeatCode,
} from "../../src/utils.js";

describe("utils seat conversions", () => {
  test("indexToRowLetter maps 0->A, 25->Z", () => {
    expect(indexToRowLetter(0)).toBe("A");
    expect(indexToRowLetter(25)).toBe("Z");
  });

  test("rowLetterToIndex maps A->0, z->25 (case-insensitive)", () => {
    expect(rowLetterToIndex("A")).toBe(0);
    expect(rowLetterToIndex("z")).toBe(25);
  });

  test("rowLetterToIndex throws out of range", () => {
    expect(() => rowLetterToIndex("@")).toThrow();
    expect(() => rowLetterToIndex("[")).toThrow();
  });

  test("formatSeat renders zero-padded seat numbers", () => {
    expect(formatSeat({ rowIndex: 0, colIndex: 0 })).toBe("A01");
    expect(formatSeat({ rowIndex: 1, colIndex: 9 })).toBe("B10");
  });

  test("parseSeatCode accepts spaces and lower/upper", () => {
    expect(parseSeatCode("B03")).toEqual({ rowIndex: 1, colIndex: 2 });
    expect(parseSeatCode("  c 7 ")).toEqual({ rowIndex: 2, colIndex: 6 });
  });

  test("parseSeatCode validates format and range", () => {
    expect(() => parseSeatCode("33")).toThrow(); // no row letter
    expect(() => parseSeatCode("A00")).toThrow(); // seat < 1
    expect(() => parseSeatCode("A51")).toThrow(); // seat > 50
  });
});
