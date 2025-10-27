import { ParsedInit } from "./types.js";
import { PARSER_MESSAGES } from "./messages.js";

// Function to parse the init
export function parseInitLine(line: string): ParsedInit {
  const tokens = line.trim().split(/\s+/);
  if (tokens.length < 3) throw new Error(PARSER_MESSAGES.MISSING_FIELDS);

  const cols = Number(tokens.pop());
  const rows = Number(tokens.pop());
  if (!Number.isInteger(rows) || !Number.isInteger(cols))
    throw new Error(PARSER_MESSAGES.INVALID_TYPE);

  const title = tokens.join(" ");
  if (!title) throw new Error(PARSER_MESSAGES.MISSING_TITLE);

  if (rows < 1 || rows > 26) throw new Error(PARSER_MESSAGES.INVALID_ROWS);

  if (cols < 1 || cols > 50) throw new Error(PARSER_MESSAGES.INVALID_COLS);

  return { title, rows, cols };
}
