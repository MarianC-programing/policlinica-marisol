import { getState, listSlots, bookAppointment, cancelAppointment, subscribe } from "./app.js";

const $ = (id) => document.getElementById(id);

function option(value, text) {
  return new Option(text, value);
}

function renderSlots() {
  const slots = listSlots($("specialty").value);
  $("slot").replaceChildren(
    ...slots.map((s) => option(s.slotId, `${s.date} ${s.time}, ${s.doctor}`)),
  );
}

function renderBookings({ bookings }) {
  const items = bookings.map((booking) => {
    const item = document.createElement("li");
    item.textContent = `${booking.code}: ${booking.date} ${booking.time}, ${booking.doctor}, ${booking.patientName} `;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Cancel";
    button.addEventListener("click", () => {
      const result = cancelAppointment(booking.code);
      $("message").textContent = result.ok ? `Appointment ${booking.code} cancelled.` : result.reason;
    });
    item.append(button);
    return item;
  });
  if (!items.length) {
    const empty = document.createElement("li");
    empty.textContent = "No appointments yet.";
    items.push(empty);
  }
  $("bookings").replaceChildren(...items);
}

const { specialties } = getState();
$("specialty").replaceChildren(...specialties.map((s) => option(s.id, `${s.name} ($${s.fee})`)));
$("specialty").addEventListener("change", renderSlots);

$("booking").addEventListener("submit", (event) => {
  event.preventDefault();
  const result = bookAppointment({ slotId: $("slot").value, patientName: $("name").value });
  $("message").textContent = result.ok ? `Booked. Your code is ${result.booking.code}.` : result.reason;
});

subscribe((state) => {
  renderSlots();
  renderBookings(state);
});

renderSlots();
renderBookings(getState());
