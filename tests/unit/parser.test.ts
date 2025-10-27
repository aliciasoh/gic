import { parseInitLine } from "../../src/parser.js";

describe("parser.parseInitLine", () => {
  it("parses a normal line with single-word title", () => {
    const res = parseInitLine("Inception 8 10");
    expect(res).toEqual({ title: "Inception", rows: 8, cols: 10 });
  });

  it("parses a title with spaces", () => {
    const res = parseInitLine("Spider Man: Homecoming 12 20");
    expect(res).toEqual({
      title: "Spider Man: Homecoming",
      rows: 12,
      cols: 20,
    });
  });

  it("throws if not enough tokens", () => {
    expect(() => parseInitLine("MovieOnly")).toThrow();
  });

  it("throws on non-integer rows/cols", () => {
    expect(() => parseInitLine("Film eight 10")).toThrow();
    expect(() => parseInitLine("Film 8 ten")).toThrow();
  });

  it("throws when title is missing", () => {
    expect(() => parseInitLine("  8 10")).toThrow();
  });

  it("validates bounds", () => {
    expect(() => parseInitLine("Film 0 10")).toThrow(); // rows < 1
    expect(() => parseInitLine("Film 27 10")).toThrow(); // rows > 26
    expect(() => parseInitLine("Film 8 0")).toThrow(); // cols < 1
    expect(() => parseInitLine("Film 8 51")).toThrow(); // cols > 50
  });
});
