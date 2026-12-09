/* ICE VAULT operator workspace — front-end only. No data leaves the browser. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  /* ---------- state (kept for this browser tab only) ---------- */
  const OCCUPIED = 75;
  const PRODUCE = ["Tomatoes", "Carrots", "Cabbages", "Maize"];
  const DEFAULTS = {
    capacity: 100, price: 15000, period: "week", draftPrice: 10000, min: 0, max: 5,
    published: ["Tomatoes", "Lettuce", "Maize"], selection: [...PRODUCE], savedSelection: [...PRODUCE], closed: [],
  };
  const STORE = "icevault-demo";
  let state = { ...DEFAULTS };
  try { state = { ...DEFAULTS, ...JSON.parse(sessionStorage.getItem(STORE)) }; } catch { /* storage unavailable */ }
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch { /* ignore */ } };

  // Sample rows exactly as supplied (the designs repeat ID BK-2026-1047).
  const BOOKINGS = [
    { id: "BK-2026-1047", produce: "Tomatoes", qty: 10, date: "2026-11-25", status: "Pending" },
    { id: "BK-2026-1046", produce: "Carrots", qty: 5, date: "2026-11-24", status: "Ongoing" },
    { id: "BK-2026-1045", produce: "Cabbages", qty: 2, date: "2026-11-23", status: "Completed" },
    { id: "BK-2026-1047", produce: "Maize", qty: 10, date: "2026-11-25", status: "Pending" },
  ];
  const TONE = { Pending: "peach", Ongoing: "teal", Completed: "green" };
  const fmtDate = (iso, opts = { month: "short", day: "numeric", year: "numeric" }) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", opts);
  const naira = (n) => `₦${Number(n).toLocaleString("en-NG")}`;
  const parseNum = (v) => { const s = v.replace(/[,\s]/g, ""); return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN; };

  /* ---------- feedback ---------- */
  let toastTimer;
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3800);
  }
  function openDialog(title, html) {
    $("#dialog-title").textContent = title;
    $("#dialog-body").innerHTML = html;
    $("#dialog").showModal();
  }
  function busy(button, done) {
    const original = button.innerHTML;
    button.setAttribute("aria-busy", "true");
    button.textContent = "Please wait…";
    setTimeout(() => { button.innerHTML = original; button.removeAttribute("aria-busy"); done(); }, 500);
  }

  /* ---------- validation ---------- */
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE = /^(\+?234|0)[789]\d{9}$/;
  const isPhone = (v) => PHONE.test(v.replace(/[\s-]/g, ""));
  const RULES = {
    required: (v) => v ? "" : "Required",
    name: (v) => v.length >= 2 ? "" : "Enter your full name",
    phone: (v) => isPhone(v) ? "" : "Enter a valid Nigerian number",
    email: (v) => EMAIL.test(v) ? "" : "Enter a valid email",
    identity: (v) => EMAIL.test(v) || isPhone(v) ? "" : "Enter a valid phone or email",
    password: (v) => v ? "" : "Enter your password",
    newPassword: (v) => v.length >= 8 && /[a-z]/i.test(v) && /\d/.test(v) ? "" : "8+ characters with a letter and number",
    positive: (v) => parseNum(v) > 0 ? "" : "Enter a number above 0",
    capacity: (v) => Number.isInteger(parseNum(v)) && parseNum(v) >= OCCUPIED && parseNum(v) <= 100000 ? "" : `Whole number, at least ${OCCUPIED}`,
    temperature: (v) => parseNum(v) >= -40 && parseNum(v) <= 30 ? "" : "Between -40 and 30",
  };
  function setError(input, message) {
    const box = input.closest(".field, .terms");
    box.classList.toggle("invalid", !!message);
    input.setAttribute("aria-invalid", String(!!message));
    $(".error", box)?.remove();
    if (message && box.classList.contains("field")) {
      const note = document.createElement("small");
      note.className = "error";
      note.setAttribute("role", "alert");
      note.textContent = message;
      box.append(note);
    }
  }
  function validate(form) {
    let first = null;
    $$("[data-rule]", form).forEach((input) => {
      const rule = input.dataset.rule;
      const message = rule === "terms" ? (input.checked ? "" : "Required") : RULES[rule](input.value.trim());
      setError(input, message);
      if (message) first ||= input;
    });
    if (first) {
      first.focus();
      toast(first.dataset.rule === "terms" ? "Please accept the Terms & Conditions to continue." : "Please check the highlighted fields.");
    }
    return !first;
  }

  /* ---------- shared bindings ---------- */
  function render() {
    const percent = Math.round((OCCUPIED / state.capacity) * 100);
    const values = {
      capacity: state.capacity, percent, available: state.capacity - OCCUPIED, freePercent: 100 - percent,
      rate: `${naira(state.price)} / ${state.period}`, temp: `${state.min}°C–${state.max}°C`,
      published: state.published.join(", ") || "None",
    };
    $$("[data-bind]").forEach((el) => { el.textContent = values[el.dataset.bind]; });
    $$("[data-fill]").forEach((el) => { if (!el.closest(".current")) el.style.width = `${percent}%`; });
    $(".current .bar").style.width = `${percent}%`;
    $("[data-offset]").style.left = `min(${percent}%, calc(100% - 150px))`;
  }

  /* ---------- bookings ---------- */
  const filters = { status: "All", query: "", date: "all", produce: "all" };
  const badge = (s) => `<span class="badge badge-${TONE[s]}">${s}</span>`;

  function renderRecent() {
    $("#recent-rows").innerHTML = BOOKINGS.map((b) => `<tr>
      <td data-label="Booking"><strong>${b.id}</strong></td><td data-label="Produce">${b.produce}</td>
      <td data-label="Quantity">${b.qty} tons</td><td data-label="Date" class="date">${fmtDate(b.date)}</td>
      <td data-label="Status">${badge(b.status)}</td></tr>`).join("");
    $("#activity-list").innerHTML = BOOKINGS.map((b) => `<li>${fmtDate(b.date)} — ${b.id}: ${b.qty} tons of ${b.produce} (${b.status})</li>`).join("");
  }
  function renderTabs() {
    $(".status-tabs").innerHTML = ["All", "Pending", "Ongoing", "Completed"].map((s) => {
      const n = s === "All" ? BOOKINGS.length : BOOKINGS.filter((b) => b.status === s).length;
      return `<button type="button" role="tab" data-status="${s}" aria-selected="${filters.status === s}">${s} · ${n}</button>`;
    }).join("");
  }
  function renderBookings() {
    const q = filters.query.toLowerCase();
    const rows = BOOKINGS.map((b, i) => ({ ...b, i })).filter((b) =>
      (filters.status === "All" || b.status === filters.status) &&
      (filters.date === "all" || b.date === filters.date) &&
      (filters.produce === "all" || b.produce === filters.produce) &&
      `${b.id} ${b.produce}`.toLowerCase().includes(q));
    $("#booking-rows").innerHTML = rows.map((b) => `<tr>
      <td data-label="Booking ID"><strong>${b.id}</strong></td>
      <td data-label="Produce"><span class="produce-cell"><img src="assets/images/${b.produce.toLowerCase()}-thumb.png" alt="" width="48" height="48">${b.produce}</span></td>
      <td data-label="Quantity">${b.qty} tons</td><td data-label="Booking date" class="date">${fmtDate(b.date)}</td>
      <td data-label="Status">${badge(b.status)}</td>
      <td><button type="button" class="text-btn" data-booking="${b.i}" aria-label="View details for ${b.id}, ${b.produce}">${icon("right")}View details</button></td></tr>`).join("")
      || `<tr><td colspan="6" class="empty">No bookings match your search or filters.</td></tr>`;
    $("#booking-count").textContent = `Showing ${rows.length} booking${rows.length === 1 ? "" : "s"}`;
    $("#date-label").textContent = filters.date === "all" ? "All dates" : fmtDate(filters.date, { month: "short", day: "numeric" });
    $("#filter-label").textContent = filters.produce === "all" ? "Filters" : filters.produce;
  }

  /* ---------- settings ---------- */
  function buildSettingsNav() {
    const links = [["facility", "Overview"], ["capacity", "Capacity"], ["produce", "Accepted produce"], ["temperature", "Temperature"], ["pricing", "Pricing"], ["availability", "Availability"]];
    $$(".settings-nav").forEach((nav) => {
      nav.setAttribute("aria-label", "Facility settings");
      nav.innerHTML = "<p>FACILITY SETTINGS</p>" + links.map(([r, t]) => `<a href="#/${r}"${nav.dataset.active === r ? ' aria-current="page"' : ""}>${t}</a>`).join("");
    });
  }
  function buildProduce() {
    $(".produce-grid").innerHTML = PRODUCE.map((p) => `<label class="produce">
      <input type="checkbox" value="${p}"><img src="assets/images/${p.toLowerCase()}.png" alt="" width="80" height="80">
      <strong>${p}</strong><i aria-hidden="true"></i>${icon("check-circle")}</label>`).join("");
  }
  const selected = () => $$(".produce input:checked").map((i) => i.value);
  function updateDrafts() {
    const cap = parseNum($("#capacity-form").elements.capacity.value);
    $('[data-draft="total"]').textContent = Number.isFinite(cap) ? cap : "—";
    $('[data-draft="available"]').textContent = Number.isFinite(cap) ? Math.max(0, cap - OCCUPIED) : "—";
    const f = $("#price-form").elements, price = parseNum(f.price.value);
    $('[data-draft="price"]').textContent = `${price > 0 ? naira(price) : "—"} / ${f.period.value}`;
    $("#draft-count").textContent = selected().length;
  }
  function fillForms() {
    $("#capacity-form").elements.capacity.value = state.capacity;
    $("#temp-form").elements.min.value = state.min;
    $("#temp-form").elements.max.value = state.max;
    $("#price-form").elements.price.value = state.draftPrice.toLocaleString("en-NG");
    $("#price-form").elements.period.value = state.period;
    $$(".produce input").forEach((i) => { i.checked = state.selection.includes(i.value); });
    $$("#capacity-form [data-rule], #temp-form [data-rule], #price-form [data-rule]").forEach((i) => setError(i, ""));
    updateDrafts();
  }
  function onSettingsSave(id, apply) {
    $(id).addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (!validate(form) || apply(form) === false) return;
      busy($(".btn-save", form), () => { save(); render(); fillForms(); toast("Changes saved in this browser tab (demo — no server)."); });
    });
  }

  /* ---------- availability calendar ---------- */
  let month = new Date(2026, 10, 1);
  let picked = "2026-11-21";
  let closedDraft = new Set(state.closed);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  function renderCalendar() {
    const y = month.getFullYear(), m = month.getMonth();
    const lead = new Date(y, m, 1).getDay();
    const cells = Math.ceil((lead + new Date(y, m + 1, 0).getDate()) / 7) * 7;
    $("#cal-title").textContent = month.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    $(".days").innerHTML = Array.from({ length: cells }, (_, i) => {
      const d = new Date(y, m, i - lead + 1), key = iso(d), outside = d.getMonth() !== m;
      const on = key === picked && !outside;
      return `<button type="button" data-date="${key}" ${outside ? "disabled" : `aria-pressed="${on}"`} class="${closedDraft.has(key) && !outside ? "closed" : ""}" aria-label="${fmtDate(key)}${closedDraft.has(key) ? ", closed" : ""}">${d.getDate()}${on ? "<small>Selected</small>" : ""}</button>`;
    }).join("");
    const open = !closedDraft.has(picked);
    $("#day-date").textContent = new Date(`${picked}T12:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    $("#day-name").textContent = fmtDate(picked, { weekday: "long" });
    const toggle = $("#day-toggle");
    toggle.textContent = open ? "Available" : "Closed";
    toggle.className = `badge badge-${open ? "green" : "grey"}`;
    toggle.setAttribute("aria-label", `${toggle.textContent}. Select to mark ${open ? "closed" : "available"}`);
    $("#day-cap").textContent = `${open ? state.capacity - OCCUPIED : 0} tons`;
    $("#day-help").textContent = open ? "Keep this date open to accept bookings for available storage." : "This date is closed and will not accept new bookings.";
  }

  /* ---------- photo upload (preview only) ---------- */
  let photos = [];
  function renderPhotos() {
    $(".previews").innerHTML = photos.map((p, i) => `<li><img src="${p.url}" alt="${esc(p.name)}"><button type="button" data-remove="${i}" aria-label="Remove ${esc(p.name)}">×</button></li>`).join("");
  }
  function addPhotos(files) {
    const all = [...files];
    const ok = all.filter((f) => /^image\/(jpeg|png)$/.test(f.type) && f.size <= 5e6);
    ok.slice(0, 6 - photos.length).forEach((f) => photos.push({ name: f.name, url: URL.createObjectURL(f) }));
    if (ok.length < all.length) toast("Only JPG or PNG images up to 5 MB can be added.");
    else if (photos.length === 6) toast("Up to 6 photos can be previewed.");
    renderPhotos();
  }
  const clearPhotos = () => { photos.forEach((p) => URL.revokeObjectURL(p.url)); photos = []; renderPhotos(); };

  /* ---------- verification code ---------- */
  function buildOtp() {
    $(".otp").innerHTML = Array.from({ length: 6 }, (_, i) => `<label><input inputmode="numeric" maxlength="6" aria-label="Digit ${i + 1}"${i ? "" : ' autocomplete="one-time-code"'}></label>`).join("");
    const inputs = $$(".otp input");
    const mark = () => inputs.forEach((i) => i.parentElement.classList.toggle("filled", !!i.value));
    const spread = (from, text) => {
      const digits = text.replace(/\D/g, "").slice(0, 6 - from);
      [...digits].forEach((d, k) => { inputs[from + k].value = d; });
      mark();
      inputs[Math.min(from + digits.length, 5)].focus();
    };
    inputs.forEach((input, i) => {
      input.addEventListener("input", () => {
        const text = input.value;
        input.value = "";
        $(".otp").classList.remove("invalid");
        if (/\d/.test(text)) spread(i, text); else mark();
      });
      input.addEventListener("focus", () => input.select());
      input.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !input.value && i) { inputs[i - 1].value = ""; inputs[i - 1].focus(); mark(); e.preventDefault(); }
        if (e.key === "ArrowLeft" && i) inputs[i - 1].focus();
        if (e.key === "ArrowRight" && i < 5) inputs[i + 1].focus();
      });
    });
  }
  let countdown;
  function startCountdown() {
    let s = 24;
    const show = (waiting) => { $("#resend-wait").hidden = !waiting; $("#resend-btn").hidden = waiting; };
    clearInterval(countdown);
    $("#resend-time").textContent = "00:24";
    show(true);
    countdown = setInterval(() => {
      $("#resend-time").textContent = `00:${String(--s).padStart(2, "0")}`;
      if (s <= 0) { clearInterval(countdown); show(false); }
    }, 1000);
  }

  /* ---------- menus ---------- */
  let menuOwner = null;
  function closeMenu() {
    $("#menu").hidden = true;
    menuOwner?.setAttribute("aria-expanded", "false");
    menuOwner = null;
  }
  function openMenu(button) {
    if (menuOwner === button) return closeMenu();
    closeMenu();
    const option = (key, value, label) => `<button type="button" data-filter="${key}" data-value="${value}" aria-checked="${filters[key] === value}" role="menuitemradio">${label}</button>`;
    const content = {
      notifications: () => `<p>Notifications</p><a href="#/bookings">2 bookings are pending</a><a href="#/occupancy">${state.capacity - OCCUPIED} tons still available</a>`,
      account: () => `<p>Operator account</p><a href="#/facility">Facility profile</a><a href="#/register-facility">Register a facility</a><a href="#/signin">Sign out</a>`,
      dates: () => option("date", "all", "All dates") + [...new Set(BOOKINGS.map((b) => b.date))].map((d) => option("date", d, fmtDate(d))).join(""),
      filters: () => "<p>Produce</p>" + option("produce", "all", "All produce") + PRODUCE.map((p) => option("produce", p, p)).join(""),
    };
    const menu = $("#menu");
    menu.innerHTML = content[button.dataset.menu]();
    menu.hidden = false;
    const r = button.getBoundingClientRect();
    const fitsBelow = r.bottom + menu.offsetHeight + 8 <= innerHeight;
    menu.style.top = `${scrollY + (fitsBelow ? r.bottom + 8 : Math.max(8, r.top - menu.offsetHeight - 8))}px`;
    menu.style.left = `${Math.max(12, Math.min(r.left, innerWidth - menu.offsetWidth - 12))}px`;
    menuOwner = button;
    button.setAttribute("aria-expanded", "true");
    $("a,button", menu)?.focus({ preventScroll: true });
  }

  /* ---------- navigation ---------- */
  const AUTH = ["register", "signin", "verify"];
  function setNav(open) {
    $("#app-shell").classList.toggle("nav-open", open);
    $(".scrim").hidden = !open;
    $(".menu-toggle").setAttribute("aria-expanded", String(open));
  }
  function route() {
    let name = location.hash.replace(/^#\//, "");
    if (!$(`[data-view="${name}"]`)) { name = "signin"; history.replaceState(null, "", "#/signin"); }
    const view = $(`[data-view="${name}"]`), auth = AUTH.includes(name);
    $("#auth-shell").hidden = !auth;
    $("#app-shell").hidden = auth;
    $$("[data-view]").forEach((v) => { v.hidden = v !== view; });
    $$("[data-nav]").forEach((a) => a.dataset.nav === view.dataset.navKey ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    document.title = `${view.dataset.title} — ICE VAULT`;
    setNav(false); closeMenu(); $("#dialog").close();
    closedDraft = new Set(state.closed);
    fillForms(); renderCalendar(); showPanel("details");
    scrollTo(0, 0);
    const tabs = $(".settings-nav", view), current = tabs && $("[aria-current]", tabs);
    if (current) tabs.scrollLeft = current.offsetLeft - (tabs.clientWidth - current.offsetWidth) / 2;
    if (name === "verify") {
      $$(".otp input").forEach((i) => { i.value = ""; i.parentElement.classList.remove("filled"); });
      startCountdown();
      $(".otp input").focus({ preventScroll: true });
    }
  }
  const go = (name) => { location.hash = `#/${name}`; };
  function showPanel(name) {
    $$("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== name; });
    $$("[data-tab]").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === name)));
  }

  /* ---------- events ---------- */
  const ACTIONS = {
    reports: () => openDialog("Reports", "<p>A Reports screen was not part of the supplied designs, so it has not been built.</p>"),
    terms: () => openDialog("Terms & Conditions", "<p>Placeholder: the legal text was not supplied with the designs.</p>"),
    privacy: () => openDialog("Privacy Policy", "<p>Placeholder: the policy text was not supplied with the designs.</p>"),
    forgot: () => openDialog("Reset password", `<p>Enter your account email.</p><form id="reset-form" novalidate><label class="field"><span>Email address</span><input type="email" data-rule="email" placeholder="you@company.com"></label><button class="btn btn-primary btn-block">Send reset link</button></form>`),
    "close-dialog": () => $("#dialog").close(),
    "toggle-nav": () => setNav(!$("#app-shell").classList.contains("nav-open")),
    "close-nav": () => setNav(false),
    browse: () => $("#photos").click(),
    skip: () => $("#main").focus(),
    reset: () => {
      state.selection = [...state.savedSelection];
      closedDraft = new Set(state.closed);
      fillForms(); renderCalendar(); toast("Unsaved changes discarded.");
    },
  };

  document.addEventListener("click", (e) => {
    const t = e.target;
    const menuButton = t.closest("[data-menu]");
    if (menuButton) return openMenu(menuButton);
    const option = t.closest("[data-filter]");
    if (option) { filters[option.dataset.filter] = option.dataset.value; closeMenu(); return renderBookings(); }
    if (!t.closest("#menu")) closeMenu();

    const action = t.closest("[data-action]");
    if (action) {
      if (["skip", "terms", "privacy"].includes(action.dataset.action)) e.preventDefault();
      return ACTIONS[action.dataset.action]();
    }
    const role = t.closest(".roles button");
    if (role) return $$(".roles button").forEach((b) => b.setAttribute("aria-checked", String(b === role)));
    const eye = t.closest(".eye");
    if (eye) {
      const input = $("input", eye.parentElement), show = input.type === "password";
      input.type = show ? "text" : "password";
      eye.setAttribute("aria-pressed", String(show));
      eye.setAttribute("aria-label", show ? "Hide password" : "Show password");
      $("use", eye).setAttribute("href", show ? "#i-eye-off" : "#i-eye");
      return;
    }
    const provider = t.closest("[data-provider]");
    if (provider) return toast(`${provider.dataset.provider} sign-in needs a backend and is not connected in this demo.`);
    const tab = t.closest("[data-tab]");
    if (tab) return showPanel(tab.dataset.tab);
    const status = t.closest("[data-status]");
    if (status) { filters.status = status.dataset.status; renderTabs(); return renderBookings(); }
    const booking = t.closest("[data-booking]");
    if (booking) {
      const b = BOOKINGS[booking.dataset.booking];
      return openDialog(b.id, `<dl>${[["Produce", b.produce], ["Quantity", `${b.qty} tons`], ["Booking date", fmtDate(b.date)], ["Status", b.status]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`);
    }
    const step = t.closest("[data-step]");
    if (step) {
      const input = $("#capacity-form").elements.capacity;
      input.value = Math.min(100000, Math.max(OCCUPIED, (parseNum(input.value) || state.capacity) + Number(step.dataset.step)));
      setError(input, "");
      return updateDrafts();
    }
    const shift = t.closest("[data-month]");
    if (shift) {
      month = new Date(month.getFullYear(), month.getMonth() + Number(shift.dataset.month), 1);
      picked = iso(month);
      return renderCalendar();
    }
    const day = t.closest("[data-date]");
    if (day) { picked = day.dataset.date; renderCalendar(); return $(`[data-date="${picked}"]:enabled`).focus(); }
    if (t.closest("#day-toggle")) { closedDraft.has(picked) ? closedDraft.delete(picked) : closedDraft.add(picked); return renderCalendar(); }
    const remove = t.closest("[data-remove]");
    if (remove) { URL.revokeObjectURL(photos.splice(remove.dataset.remove, 1)[0].url); return renderPhotos(); }
    if (t.closest("#resend-btn")) { startCountdown(); return toast("Demo: no message is sent. Enter any 6 digits."); }
    if (t.closest(".sidebar a")) setNav(false);
  });

  document.addEventListener("input", (e) => {
    if (e.target.matches(".invalid input")) setError(e.target, "");
    if (e.target.id === "search") { filters.query = e.target.value.trim(); renderBookings(); }
    if (e.target.closest(".panel")) {
      if (e.target.matches(".produce input")) state.selection = selected();
      updateDrafts();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { menuOwner?.focus(); closeMenu(); setNav(false); }
  });
  addEventListener("resize", () => { closeMenu(); if (innerWidth >= 1100) setNav(false); });

  document.addEventListener("submit", (e) => {
    if (e.target.id !== "reset-form") return;
    e.preventDefault();
    if (validate(e.target)) { $("#dialog").close(); toast("Demo: no email was sent — there is no backend."); }
  });
  const onSubmit = (id, handler) => $(id).addEventListener("submit", (e) => { e.preventDefault(); handler(e.currentTarget); });

  onSubmit("#register-form", (f) => validate(f) && busy($(".btn-primary", f), () => { f.reset(); go("verify"); toast("Demo: no code is sent. Enter any 6 digits."); }));
  onSubmit("#signin-form", (f) => validate(f) && busy($(".btn-primary", f), () => { f.reset(); go("dashboard"); toast("Signed in (demo — credentials are not checked)."); }));
  onSubmit("#otp-form", (f) => {
    if (!$$(".otp input").every((i) => i.value)) { $(".otp").classList.add("invalid"); $$(".otp input").find((i) => !i.value).focus(); return toast("Enter all 6 digits."); }
    busy($(".btn-primary", f), () => { go("register-facility"); toast("Account verified (demo)."); });
  });
  onSubmit("#facility-form", (f) => validate(f) && busy($(".btn-submit", f), () => { f.reset(); clearPhotos(); go("verification"); toast("Demo: details were not transmitted anywhere."); }));
  $("#facility-form .btn-cancel").addEventListener("click", () => { $("#facility-form").reset(); clearPhotos(); $$("#facility-form [data-rule]").forEach((i) => setError(i, "")); });

  onSettingsSave("#capacity-form", (f) => { state.capacity = parseNum(f.elements.capacity.value); });
  onSettingsSave("#temp-form", (f) => {
    const min = parseNum(f.elements.min.value), max = parseNum(f.elements.max.value);
    if (min >= max) { setError(f.elements.max, "Must exceed minimum"); return false; }
    Object.assign(state, { min, max });
  });
  onSettingsSave("#price-form", (f) => {
    const price = parseNum(f.elements.price.value);
    Object.assign(state, { price, draftPrice: price, period: f.elements.period.value });
  });
  onSettingsSave("#produce-form", () => {
    const list = selected();
    if (!list.length) { toast("Select at least one produce type."); return false; }
    Object.assign(state, { published: list, selection: list, savedSelection: list });
  });
  onSubmit("#day-form", (f) => busy($(".btn-primary", f), () => { state.closed = [...closedDraft]; save(); toast("Availability saved in this browser tab (demo)."); }));

  $("#photos").addEventListener("change", (e) => { addPhotos(e.target.files); e.target.value = ""; });
  const zone = $("#dropzone");
  ["dragenter", "dragover"].forEach((n) => zone.addEventListener(n, (e) => { e.preventDefault(); zone.classList.add("drag"); }));
  ["dragleave", "drop"].forEach((n) => zone.addEventListener(n, (e) => { e.preventDefault(); zone.classList.remove("drag"); }));
  zone.addEventListener("drop", (e) => addPhotos(e.dataTransfer.files));

  /* ---------- start ---------- */
  $$(".social").forEach((el) => {
    el.innerHTML = ["Google", "Apple"].map((p) => `<button type="button" class="${p.toLowerCase()}" data-provider="${p}"><img src="assets/icons/${p.toLowerCase()}.png" alt="">Continue with ${p}</button>`).join("");
  });
  buildSettingsNav(); buildProduce(); buildOtp();
  renderRecent(); renderTabs(); renderBookings(); render();
  addEventListener("hashchange", route);
  route();
})();
