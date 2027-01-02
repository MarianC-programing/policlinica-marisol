import { SPECIALTIES, DOCTORS } from "./data.js";

const state = { version: 0, bookings: [] };
const listeners = new Set();
const DAYS_AHEAD = 14;

// Panama has no daylight saving time, so UTC-5 is always right.
function panamaDate(offsetDays) {
  return new Date(Date.now() - 5 * 3600e3 + offsetDays * 86400e3);
}

export function listSlots(specialtyId) {
  const taken = new Set(state.bookings.map((b) => b.slotId));
  const slots = [];
  for (let offset = 1; offset <= DAYS_AHEAD; offset++) {
    const day = panamaDate(offset);
    const date = day.toISOString().slice(0, 10);
    for (const doctor of DOCTORS) {
      if (specialtyId && doctor.specialty !== specialtyId) continue;
      if (!doctor.days.includes(day.getUTCDay())) continue;
      for (const time of doctor.hours) {
        const slotId = `${doctor.id}_${date}_${time}`;
        if (!taken.has(slotId)) {
          slots.push({ slotId, date, time, doctor: doctor.name, specialty: doctor.specialty });
        }
      }
    }
  }
  return slots;
}

export function getState() {
  return structuredClone({ version: state.version, specialties: SPECIALTIES, bookings: state.bookings });
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function commit() {
  state.version += 1;
  listeners.forEach((listener) => listener(getState()));
}

const fail = (reason) => ({ ok: false, reason });

export function checkBooking({ slotId, patientName } = {}) {
  const name = String(patientName ?? "").trim();
  if (name.length < 2 || name.length > 60) return fail("Enter a name between 2 and 60 characters.");
  const slot = listSlots().find((s) => s.slotId === slotId);
  if (!slot) return fail("That time is not available.");
  return { ok: true, slot, patientName: name };
}

export function bookAppointment(request, expectedVersion) {
  if (expectedVersion !== undefined && expectedVersion !== state.version) {
    return fail("The schedule changed. Review it and try again.");
  }
  const check = checkBooking(request);
  if (!check.ok) return check;
  const booking = { code: `MD-${1001 + state.version}`, patientName: check.patientName, ...check.slot };
  state.bookings.push(booking);
  commit();
  return { ok: true, booking: { ...booking } };
}

export function cancelAppointment(code) {
  const index = state.bookings.findIndex((b) => b.code === code);
  if (index === -1) return fail("No appointment has that code.");
  state.bookings.splice(index, 1);
  commit();
  return { ok: true, code };
}
