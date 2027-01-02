import { getState, listSlots, checkBooking, bookAppointment, cancelAppointment } from "./app.js";
import { SPECIALTIES } from "./data.js";

const withoutName = ({ patientName, ...booking }) => booking;
const object = (properties, required = []) => ({ type: "object", additionalProperties: false, properties, required });

export function registerActions(actions) {
  actions.register({
    name: "get_schedule",
    description: "Read the specialties with fees, this visitor's appointments, the schedule version, today in Panama and free times. Call it in every turn that needs any of these. Pass a specialty, and a date when the visitor means a day such as tomorrow.",
    effect: "read",
    inputSchema: object({ specialty: { type: "string", enum: SPECIALTIES.map((s) => s.id) }, date: { type: "string", description: "YYYY-MM-DD" } }),
    execute: ({ specialty, date } = {}) => ({
      ...getState(),
      bookings: getState().bookings.map(withoutName),
      today: new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10),
      freeTimes: listSlots(specialty).filter((s) => !date || s.date === date).slice(0, 20),
    }),
  });
  actions.register({
    name: "book_appointment",
    description: "Book one free time. First call website_get_schedule in this turn for the slotId and version. Ask the visitor for a name if they gave none. The browser asks them to confirm.",
    effect: "irreversible",
    inputSchema: object(
      {
        slotId: { type: "string" },
        patientName: { type: "string", minLength: 2, maxLength: 60 },
        expectedVersion: { type: "integer", minimum: 0 },
      },
      ["slotId", "patientName", "expectedVersion"],
    ),
    execute: ({ expectedVersion, ...request }) => {
      const result = bookAppointment(request, expectedVersion);
      return result.ok ? { ...result, booking: withoutName(result.booking) } : result;
    },
  });
  actions.register({
    name: "cancel_appointment",
    description: "Cancel an appointment by the code shown in website_get_schedule. The browser asks the visitor to confirm.",
    effect: "irreversible",
    inputSchema: object({ code: { type: "string" } }, ["code"]),
    execute: ({ code }) => cancelAppointment(code),
  });
}

export { checkBooking };
