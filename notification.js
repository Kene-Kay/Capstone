// ---------- 1. User name (saved by started.html) ----------
const fullName = localStorage.getItem("userName") || "Guest";

document.querySelectorAll(".userName").forEach(el => {
  el.textContent = fullName;
});

const initials = fullName
  .trim()
  .split(/\s+/)
  .map(word => word[0])
  .slice(0, 2)
  .join("")
  .toUpperCase();

document.getElementById("sideInitials").textContent = initials;
document.getElementById("topInitials").textContent = initials;

// ---------- 2. Log out ----------
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("userName");
  window.location.href = "started.html";
});

// ---------- 3. Cold room data (replace with real data later) ----------
const request = { crates: 20, from: "2025-05-20", to: "2025-05-25" };

const rooms = [
  {
    id: 1,
    name: "FreshKeep Mile 12",
    location: "Mile 12 Market, Lagos",
    rating: 4.8,
    tags: ["Tomatoes", "Pepper", "Leafy greens"],
    available: 66,
    occupied: 45,
    price: 320
  },
  {
    id: 2,
    name: "Agro-Fresh Thermal Hub",
    location: "Ketu, Lagos",
    rating: 4.6,
    tags: ["Tomatoes", "Onions", "Fruits"],
    available: 80,
    occupied: 0,
    price: 280
  },
  {
    id: 3,
    name: "FreshKeep Mile 12",
    location: "Mile 12 Market, Lagos",
    rating: 4.8,
    tags: ["Tomatoes", "Pepper", "Leafy greens"],
    available: 66,
    occupied: 45,
    price: 320
  }
];

// ---------- 4. Render ----------
const roomList = document.getElementById("roomList");

document.getElementById("roomCount").textContent =
  rooms.length + " cold room" + (rooms.length === 1 ? "" : "s") + " available";

document.getElementById("requestInfo").textContent =
  request.crates + " crates, " + request.from + " to " + request.to;

if (rooms.length === 0) {
  roomList.innerHTML = '<p class="empty">No cold rooms are free for these dates. Try different dates.</p>';
}

rooms.forEach(room => {
  const card = document.createElement("article");
  card.className = "room-card";

  card.innerHTML = `
    <div class="card-top">
      <div>
        <h3>${room.name}</h3>
        <p class="location"><i class="ph-fill ph-map-pin"></i> ${room.location}</p>
      </div>
      <span class="rating"><i class="ph-fill ph-star"></i> ${room.rating}</span>
    </div>

    <div class="tags">
      ${room.tags.map(tag => `<span class="tag">${tag}</span>`).join("")}
    </div>

    <div class="occupancy">
      <span>${room.available} crates available for your dates</span>
      <span>${room.occupied}% occupied</span>
    </div>
    <div class="track"><div class="fill" style="width:${room.occupied}%"></div></div>

    <div class="card-bottom">
      <p class="price">&#8358;${room.price} <small>/ crate / day</small></p>
      <a class="details-link" href="bookings.html?room=${room.id}">
        View details <i class="ph ph-arrow-right"></i>
      </a>
    </div>
  `;

  roomList.appendChild(card);
});