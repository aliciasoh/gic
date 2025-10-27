import { MESSAGES } from "../../src/messages.js";

describe("messages", () => {
  test("has core CLI messages", () => {
    expect(MESSAGES).toHaveProperty("INIT_PROMPT");
    expect(MESSAGES).toHaveProperty("WELCOME");
    expect(typeof MESSAGES.WELCOME).toBe("function");
  });

  test("has error helpers", () => {
    expect(MESSAGES).toHaveProperty("OVERBOOK");
    expect(typeof MESSAGES.OVERBOOK).toBe("function");
  });
});
