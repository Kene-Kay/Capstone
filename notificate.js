/* =========================================================
   1. PAGE LINKS
   Put the filename of each page you build here.
   Every element with data-page="name" in the HTML will
   open the file listed below when clicked.
   ========================================================= */
const PAGES = {
  home:          "index.html",
  dashboard:     "dashboard.html",
  bookings:      "booking.html",        // this page
  myStorage:     "storage.html",
  payment:       "payment.html",
  notifications: "notificate.html",
  profile:       "profile.html",
  logout:        "login.html",
  details:       "room-details.html"  // receives ?id=<room id>
};

document.querySelectorAll("[data-page]").forEach((el) => {
  const target = PAGES[el.dataset.page];
  if (!target) return;
  if (el.tagName === "A") {
    el.setAttribute("href", target);        // anchors: real links
  } else {
    el.addEventListener("click", () => (window.location.href = target)); // buttons
  }
});

/* =========================================================
   2. DATA  (replace with your backend/API later)
   x / y = pin position on the map in %
   ========================================================= */
const ROOMS = [
  { id: 1, name: "FreshKeep Mile 12",     place: "Mile 12 Market, Lagos", rating: 4.8, km: 1.8,
    produce: ["Tomatoes", "Pepper", "Leafy greens"], available: 66, occupied: 45, price: 320,
    verified: true, image: "images/freshkeep.jpg", x: 24, y: 34 },
  { id: 2, name: "Agro-Fresh Thermal Hub", place: "Ketu, Lagos",          rating: 4.6, km: 3.2,
    produce: ["Tomatoes", "Onions", "Fruits"],      available: 80, occupied: 0,  price: 280,
    verified: true, image: "images/agrofresh.jpg",  x: 66, y: 55 },
  { id: 3, name: "FarmGate Solar Coldroom", place: "Ojota, Lagos",        rating: 4.4, km: 5.6,
    produce: ["Pepper", "Fruits", "Leafy greens"],  available: 60, occupied: 0,  price: 250,
    verified: false, image: "images/farmgate.jpg",  x: 46, y: 72 }
];

/* =========================================================
   3. ELEMENTS + STATE
   ========================================================= */
const $ = (id) => document.getElementById(id);
const els = {
  form: $("searchForm"), location: $("location"), produce: $("produce"), crates: $("crates"),
  filterBtn: $("filterBtn"), filterPanel: $("filterPanel"),
  verifiedOnly: $("verifiedOnly"), maxPrice: $("maxPrice"), resetFilters: $("resetFilters"),
  sort: $("sort"), results: $("results"), list: $("roomList"),
  pins: $("pins"), mapCount: $("mapCount")
};

const naira = (n) => "₦" + n.toLocaleString("en-NG");

/* =========================================================
   4. FILTER + SORT
   ========================================================= */
function getVisibleRooms() {
  const produce = els.produce.value;
  const crates = Number(els.crates.value) || 0;
  const maxPrice = Number(els.maxPrice.value) || Infinity;

  let rooms = ROOMS.filter((r) =>
    (produce === "all" || r.produce.includes(produce)) &&
    r.available >= crates &&
    r.price <= maxPrice &&
    (!els.verifiedOnly.checked || r.verified)
  );

  const sorters = {
    recommend: (a, b) => b.rating - a.rating,
    price:     (a, b) => a.price - b.price,
    rating:    (a, b) => b.rating - a.rating,
    distance:  (a, b) => a.km - b.km
  };
  return rooms.sort(sorters[els.sort.value]);
}

/* =========================================================
   5. RENDER
   ========================================================= */
function cardHTML(r) {
  const selected = els.produce.value;
  const tags = r.produce
    .map((p) => `<span class="tag${p === selected ? " match" : ""}">${p}</span>`)
    .join("");

  return `
    <article class="card" data-id="${r.id}">
      <div class="card-media">
        <img src="${r.image}" alt="${r.name} cold room" loading="lazy"
             onerror="this.style.display='none'" />
        ${r.verified ? '<span class="badge">Verified</span>' : ""}
        <span class="distance">${r.km} km away</span>
      </div>
      <div class="card-body">
        <div class="card-top">
          <h3 class="card-title">${r.name}</h3>
          <span class="rating"><svg><use href="#i-star"/></svg>${r.rating.toFixed(1)}</span>
        </div>
        <p class="place"><svg><use href="#i-pin"/></svg>${r.place}</p>
        <div class="tags">${tags}</div>
        <div class="capacity">
          <span>${r.available} crates available for your dates</span>
          <span>${r.occupied}% occupied</span>
        </div>
        <div class="bar"><i style="width:${r.occupied}%"></i></div>
        <div class="card-foot">
          <p class="price">${naira(r.price)} <small>/ crate / day</small></p>
          <a class="details-link" href="${PAGES.details}?id=${r.id}">
            View details <svg><use href="#i-arrow"/></svg>
          </a>
        </div>
      </div>
    </article>`;
}

function render() {
  const rooms = getVisibleRooms();

  // list
  els.list.innerHTML = rooms.length
    ? rooms.map(cardHTML).join("")
    : `<div class="empty"><strong>No cold rooms match</strong>
       <p>Try fewer crates, another produce type, or reset your filters.</p></div>`;

  // map pins (each pin is a link to that room's details page)
  els.pins.innerHTML = rooms.map((r) => `
    <a class="pin" data-id="${r.id}" style="left:${r.x}%;top:${r.y}%"
       href="${PAGES.details}?id=${r.id}" aria-label="${r.name}, ${naira(r.price)} per crate per day">
      <svg><use href="#i-snow"/></svg>${naira(r.price)}
    </a>`).join("");

  els.mapCount.textContent =
    `${rooms.length} cold room${rooms.length === 1 ? "" : "s"} in this area`;
}

/* =========================================================
   6. EVENTS
   ========================================================= */
// Search button (and Enter key)
els.form.addEventListener("submit", (e) => { e.preventDefault(); render(); });

// Live updates for dropdowns / filters
[els.produce, els.sort, els.verifiedOnly].forEach((el) => el.addEventListener("change", render));
els.maxPrice.addEventListener("input", render);

// Filters button toggles the panel
els.filterBtn.addEventListener("click", () => {
  const open = els.filterPanel.hidden;
  els.filterPanel.hidden = !open;
  els.filterBtn.setAttribute("aria-expanded", String(open));
});

// Reset filters
els.resetFilters.addEventListener("click", () => {
  els.verifiedOnly.checked = false;
  els.maxPrice.value = "";
  render();
});

// List / Map toggle
document.querySelectorAll(".toggle button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".toggle button").forEach((b) => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    els.results.dataset.view = btn.dataset.view;
  });
});

// Hover a card -> highlight its pin on the map
els.list.addEventListener("mouseover", (e) => {
  const card = e.target.closest(".card");
  els.pins.querySelectorAll(".pin").forEach((p) =>
    p.classList.toggle("is-active", card && p.dataset.id === card.dataset.id));
});
els.list.addEventListener("mouseleave", () =>
  els.pins.querySelectorAll(".pin").forEach((p) => p.classList.remove("is-active")));

// Clicking anywhere on a card opens its details page
els.list.addEventListener("click", (e) => {
  if (e.target.closest("a")) return;           // the link handles itself
  const card = e.target.closest(".card");
  if (card) window.location.href = `${PAGES.details}?id=${card.dataset.id}`;
});

render(); // first paint