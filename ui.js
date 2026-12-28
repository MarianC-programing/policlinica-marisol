import { getState, listSlots, bookAppointment, cancelAppointment, subscribe } from "./app.js";

const $ = (id) => document.getElementById(id);
const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text, ...props });
const checked = (name) => document.querySelector(`input[name="${name}"]:checked`)?.value;
const nice = (date) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

function choice(name, value, label, selected) {
  const wrap = document.createElement("label");
  wrap.className = "choice";
  wrap.append(el("input", "", { type: "radio", name, value, checked: selected, required: true }), el("span", label));
  return wrap;
}

function renderTimes() {
  const times = listSlots(checked("specialty")).filter((s) => s.date === $("day").value);
  $("times").replaceChildren(
    ...times.map((s) => choice("slot", s.slotId, `${s.time} · ${s.doctor}`, false)),
  );
}

function renderDays() {
  const previous = $("day").value;
  const days = [...new Set(listSlots(checked("specialty")).map((s) => s.date))];
  $("day").replaceChildren(...days.map((d) => new Option(nice(d), d)));
  if (days.includes(previous)) $("day").value = previous;
  renderTimes();
}

function render({ specialties, bookings }) {
  renderDays();
  $("next").replaceChildren(
    ...specialties.map((s) => {
      const next = listSlots(s.id)[0];
      const item = el("li", "");
      item.append(el("strong", s.name), el("span", next ? `${nice(next.date)}, ${next.time}` : "No free times"));
      return item;
    }),
  );
  const items = bookings.map((b) => {
    const item = el("li", "", { className: "card" });
    const cancel = el("button", "Cancel", { type: "button", className: "btn ghost" });
    cancel.addEventListener("click", () => {
      const result = cancelAppointment(b.code);
      $("message").textContent = result.ok ? `Appointment ${b.code} cancelled.` : result.reason;
    });
    item.append(el("span", `${b.code} · ${nice(b.date)} ${b.time} · ${b.doctor} · ${b.patientName}`), cancel);
    return item;
  });
  $("bookings").replaceChildren(...(items.length ? items : [el("li", "No appointments yet.")]));
}

$("specialties").replaceChildren(
  ...getState().specialties.map((s, i) => choice("specialty", s.id, `${s.name} · $${s.fee}`, i === 0)),
);
$("specialties").addEventListener("change", renderDays);
$("day").addEventListener("change", renderTimes);
$("booking").addEventListener("submit", (event) => {
  event.preventDefault();
  const result = bookAppointment({ slotId: checked("slot"), patientName: $("name").value });
  $("message").textContent = result.ok ? `Booked. Your code is ${result.booking.code}.` : result.reason;
});

subscribe(render);
render(getState());

for (const button of document.querySelectorAll("[data-prompt]")) {
  button.addEventListener("click", () => {
    const input = $("ns-input");
    if (!input) return;
    input.value = button.dataset.prompt;
    input.focus();
  });
}
