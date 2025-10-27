import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { createPlan, defaultAllocate, allocateFromStart } from "./seating.js";
import { parseInitLine } from "./parser.js";
import { BookingStore } from "./booking.js";
import { renderMap, toKey } from "./render.js";
import { parseSeatCode } from "./utils.js";
import { MESSAGES } from "./messages.js";
async function main() {
    const rl = readline.createInterface({ input, output });
    // Initial setup: prompt for movie title and seating map definition
    output.write(MESSAGES.INIT_PROMPT);
    const line = (await rl.question("")).trim();
    let init;
    try {
        init = parseInitLine(line);
    }
    catch (e) {
        // Any parser error is user-facing; we print and exit.
        console.error(e.message);
        process.exit(1);
    }
    // Build the empty seating plan and initialize the booking store.
    const plan = createPlan(init.rows, init.cols);
    const store = new BookingStore(init.title, plan);
    // Main interaction loop: menu -> action -> back to menu until exit
    while (true) {
        // Print welcome + menu with dynamic availability
        output.write(MESSAGES.WELCOME(init.title, store.available));
        // Read user selection (1: Book, 2: Check bookings, 3: Exit)
        const sel = (await rl.question(MESSAGES.ENTER_SELECTION)).trim();
        // Exit flow
        if (sel === "3") {
            output.write(MESSAGES.GOODBYE);
            break;
        }
        // Check bookings flow (loops until user enters blank)
        if (sel === "2") {
            // If there are no bookings yet, short-circuit back to main menu
            if (store.list().length === 0) {
                output.write(MESSAGES.NO_BOOKINGS);
                continue;
            }
            // Stay in this inner loop: prompt for a booking id repeatedly
            // until the user submits a blank line.
            while (true) {
                const bid = await rl.question(MESSAGES.CHECK_BOOKING_PROMPT);
                const trimmed = bid.trim();
                // Blank input: leave the check-bookings loop, return to main menu.
                if (!trimmed)
                    break;
                // Look up the booking by id; show a friendly message if not found.
                const found = store.list().find((b) => b.id === trimmed);
                if (!found) {
                    output.write(MESSAGES.BOOKING_NOT_FOUND);
                    continue; // prompt for another booking id
                }
                // Highlight ONLY this booking’s seats as 'o'.
                // Other already-booked seats remain '#', empty seats remain '.'.
                const highlight = new Set(found.seats.map(toKey));
                output.write(MESSAGES.BOOKING_ID_LINE(found.id));
                output.write(MESSAGES.SELECTED_SEATS_HEADER + "\n");
                output.write(renderMap(plan, highlight) + "\n\n");
                // Do not 'continue' to main menu here; the while-loop re-prompts for another id.
            }
            // User pressed Enter on a blank line: return to the main menu.
            continue;
        }
        // Book tickets flow
        if (sel !== "1")
            continue;
        // Ask for the number of tickets in a robust loop:
        // - blank => back to main menu
        // - non-integer / <= 0 => error + re-prompt
        // - exceeding availability => error + re-prompt
        let ticketCount = null;
        while (true) {
            const req = await rl.question(MESSAGES.TICKET_PROMPT);
            const t = req.trim();
            // Blank input: cancel and return to main menu
            if (!t) {
                ticketCount = null;
                break;
            }
            const n = Number(t);
            if (!Number.isInteger(n) || n <= 0) {
                output.write(MESSAGES.INVALID_TICKET_NUMBER);
                continue;
            }
            if (n > store.available) {
                output.write(MESSAGES.OVERBOOK(store.available));
                continue;
            }
            ticketCount = n;
            break;
        }
        // If user cancelled with blank, go back to main menu.
        if (ticketCount == null) {
            continue;
        }
        // Compute the default allocation preview for the requested ticket count.
        // This does NOT mutate the plan yet; it just shows a proposed selection.
        let allocation = defaultAllocate(plan, ticketCount);
        let highlight = new Set(allocation.seats.map(toKey));
        // Show the preview and the booking id that will be used if confirmed.
        output.write(MESSAGES.BOOKING_RESERVED(ticketCount, init.title));
        const bookingId = store.nextId();
        output.write(MESSAGES.BOOKING_ID(bookingId));
        output.write(MESSAGES.SELECTED_SEATS_HEADER);
        output.write(renderMap(plan, highlight) + "\n\n");
        // Optional: let the user change the starting position, which re-allocates
        // the seats using the "allocateFromStart" rule (fill to the right, then overflow).
        const newPos = await rl.question(MESSAGES.CHANGE_POSITION);
        const newTrim = newPos.trim();
        if (newTrim) {
            try {
                const seatRef = parseSeatCode(newTrim);
                allocation = allocateFromStart(plan, seatRef, ticketCount);
                highlight = new Set(allocation.seats.map(toKey));
                // Reprint the allocation preview for the updated starting position.
                output.write(MESSAGES.BOOKING_ID_LINE(bookingId));
                output.write(MESSAGES.SELECTED_SEATS_HEADER);
                output.write(renderMap(plan, highlight) + "\n\n");
            }
            catch (e) {
                // Invalid seat code or out-of-range number => friendly error and back to menu
                output.write(MESSAGES.INVALID_SEAT_INPUT(e.message));
                continue; // return to main menu
            }
        }
        // Final confirmation: blank => accept; non-blank => re-prompt/change again.
        await rl.question(MESSAGES.CONFIRM_PROMPT);
        // Persist the booking: this marks seats as booked in the plan and stores the record.
        store.confirm(bookingId, allocation.seats);
        // Print the explicit confirmation line (as per spec) before looping back to the menu.
        output.write(MESSAGES.BOOKING_CONFIRMED(bookingId));
    }
    // Cleanly close the readline interface and exit.
    rl.close();
}
main().catch((e) => {
    console.error(e);
    process.exit(1);
});
