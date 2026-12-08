const RATE = 320;          // ₦ per crate per day
const EXT_RATE = 384;      // ₦ per crate per extra day (matches the ₦15,360 in the design)
const AVAILABLE = 86;      // crates free for the selected dates

// ---------- State ----------
const booking = { produce: "Tomatoes", crates: 20, checkIn: "2025-05-20", checkOut: "2025-05-25" };
let extension = { days: 2, previous: "", next: "" };

// ---------- Helpers ----------
const $ = (id) => document.getElementById(id);
const naira = (n) => "₦" + n.toLocaleString("en-NG");
const toDate = (iso) => new Date(iso + "T00:00:00");
const toISO = (d) => d.toLocaleDateString("en-CA");              // YYYY-MM-DD
const longDate = (iso) =>
  toDate(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const nights = () => Math.round((toDate(booking.checkOut) - toDate(booking.checkIn)) / 86400000);
const total = () => booking.crates * nights() * RATE;
const extFee = () => booking.crates * extension.days * EXT_RATE;

// ---------- Fill every [data-iv-bind] on the page ----------
function render() {
  const payLabel = "Pay " + naira(total());
  const values = {
    produce: booking.produce,
    cratesText: booking.crates + " crates",
    checkInISO: booking.checkIn,
    checkOutISO: booking.checkOut,
    rate: naira(RATE) + "/crate",
    total: naira(total()),
    extFee: naira(extFee()),
    extPrev: extension.previous,
    extNew: extension.next,
    extPlus: "+" + extension.days + " days",
    extAdded: `We added ${extension.days} days to your storage at FreshKeep Mile 12.`,
  };
  document.querySelectorAll("[data-iv-bind]").forEach((el) => {
    el.textContent = values[el.dataset.ivBind] ?? "";
  });
  $("iv-payBtn").textContent = payLabel;
}

// ---------- Modal navigation ----------
function show(id) {
  document.querySelectorAll(".iv-modal").forEach((m) => (m.hidden = m.id !== id));
  $("iv-overlay").hidden = false;
  render();
  const first = $(id).querySelector("input, select, .iv-btn-primary");
  if (first) first.focus();
}
function closeAll() {
  $("iv-overlay").hidden = true;
  document.querySelectorAll(".iv-modal").forEach((m) => (m.hidden = true));
}

document.addEventListener("click", (e) => {
  const open = e.target.closest("[data-iv-open]");
  const go = e.target.closest("[data-iv-go]");
  if (open) show(open.dataset.ivOpen);
  else if (go) show(go.dataset.ivGo);
  else if (e.target.closest("[data-iv-close]")) closeAll();
  else if (e.target === $("iv-overlay")) closeAll();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

// ---------- Steppers (+ / −) ----------
document.querySelectorAll("[data-iv-step]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = $(btn.dataset.ivStep);
    const min = Number(input.min) || 1;
    const max = Number(input.max) || Infinity;
    const next = Number(input.value) + Number(btn.dataset.ivDelta);
    input.value = Math.min(max, Math.max(min, next));
    input.dispatchEvent(new Event("input"));
  });
});

// ---------- Step 1: booking details ----------
function updateDetails() {
  booking.produce = $("iv-produce").value;
  booking.crates = Number($("iv-crates").value) || 0;
  booking.checkIn = $("iv-checkIn").value;
  booking.checkOut = $("iv-checkOut").value;

  const note = $("iv-availability");
  let error = "";
  if (!booking.checkIn || !booking.checkOut || nights() < 1) error = "Check-out must be after check-in.";
  else if (booking.crates < 1) error = "Enter at least 1 crate.";
  else if (booking.crates > AVAILABLE) error = `Only ${AVAILABLE} crates are available for your selected dates.`;

  note.classList.toggle("iv-error", Boolean(error));
  note.textContent = error || `✓ ${AVAILABLE} crates available for your selected dates`;
  $("iv-toReview").disabled = Boolean(error);
  if (!error) render();
}
["iv-produce", "iv-crates", "iv-checkIn", "iv-checkOut"].forEach((id) => $(id).addEventListener("input", updateDetails));
$("iv-toReview").addEventListener("click", () => show("iv-review"));

// ---------- Step 3: payment method ----------
document.querySelectorAll('input[name="pay"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    $("iv-bankDetails").hidden = radio.value !== "bank" || !radio.checked;
  });
});

// ---------- Step 4: confirmed -> My storage ----------
function showStorage() {
  $("iv-myStorage").hidden = false;
  $("iv-storageSummary").textContent =
    `${booking.crates} crates of ${booking.produce.toLowerCase()} · ` +
    `${longDate(booking.checkIn)} to ${longDate(booking.checkOut)} · Code CR-1105-M12`;
}
$("iv-viewStorage").addEventListener("click", () => { showStorage(); closeAll(); });

// ---------- Step 5: extend storage ----------
function updateExtension() {
  extension.days = Number($("iv-extDays").value) || 1;
  $("iv-extNotice").textContent = `✓ Space available for ${booking.crates} crates`;
  render();
}
$("iv-extDays").addEventListener("input", updateExtension);
document.querySelector('[data-iv-open="iv-extend"]').addEventListener("click", updateExtension);

$("iv-confirmExt").addEventListener("click", () => {
  extension.previous = longDate(booking.checkOut);
  const d = toDate(booking.checkOut);
  d.setDate(d.getDate() + extension.days);
  booking.checkOut = toISO(d);
  extension.next = longDate(booking.checkOut);
  show("iv-extended");
});

// ---------- Step 6: extension confirmed ----------
$("iv-viewUpdated").addEventListener("click", () => { showStorage(); closeAll(); });

// ---------- Init ----------
updateDetails();
render();