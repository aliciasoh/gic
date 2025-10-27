// For cli.ts
export const MESSAGES = {
  INIT_PROMPT:
    "Please define movie title and seating map in [Title] [Row] [SeatsPerRow] format:\n> ",

  WELCOME: (title: string, available: number) =>
    `\nWelcome to GIC Cinemas\n[1] Book tickets for ${title} (${available} seats available)\n[2] Check bookings\n[3] Exit\n`,

  ENTER_SELECTION: "Please enter your selection:\n> ",

  GOODBYE: "Thank you for using GIC Cinemas system. Bye!\n",

  // Booking flow
  TICKET_PROMPT:
    "Enter number of tickets to book, or enter blank to go back to main menu:\n> ",
  INVALID_TICKET_NUMBER: "Please enter a positive integer.\n",
  OVERBOOK: (remaining: number) =>
    `Sorry, there are only ${remaining} seats available.\n`,
  BOOKING_RESERVED: (count: number, title: string) =>
    `Successfully reserved ${count} ${title} tickets.\n`,
  BOOKING_ID: (id: string) => `Booking id: ${id}\n`,
  BOOKING_ID_LINE: (id: string) => `\nBooking id: ${id}\n`,
  SELECTED_SEATS_HEADER: "Selected seats:\n\n",
  CHANGE_POSITION:
    "Enter blank to accept seat selection, or enter new seating position:\n> ",
  CONFIRM_PROMPT:
    "Enter blank to accept seat selection, or enter new seating position\n> ",
  BOOKING_CONFIRMED: (id: string) => `\nBooking id: ${id} confirmed.\n`,
  INVALID_SEAT_INPUT: (msg: string) => `Invalid input: ${msg}\n`,

  // Check bookings
  CHECK_BOOKING_PROMPT:
    "Enter booking id, or enter blank to go back to main menu:\n> ",
  BOOKING_NOT_FOUND: "Booking id not found.\n",
  NO_BOOKINGS: "No bookings yet.\n",
};

// For parser.ts
export const PARSER_MESSAGES = {
  MISSING_FIELDS: "Please provide: [Title] [Rows] [SeatsPerRow]",
  INVALID_TYPE: "Rows and SeatsPerRow must be integers",
  MISSING_TITLE: "Title is required",
  INVALID_ROWS: "Rows must be 1..26",
  INVALID_COLS: "SeatsPerRow must be 1..50",
};

// For utils.ts
export const SEAT_MESSAGES = {
  INVALID_ROW_LETTER: "Invalid row letter",
  INVALID_SEAT_CODE: "Invalid seat code. Use e.g., B03",
  SEAT_NUMBER_OUT_OF_RANGE: "Seat number out of range",
};
