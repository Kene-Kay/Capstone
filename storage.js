const bookingsData = [
  {
    id: 'CR-1105-M12',
    category: 'active',
    title: '20 crates of Tomatoes',
    facility: 'FreshKeep Mile 12',
    status: 'confirmed',
    period: '20 May 2025 - 25 May 2025',
    fee: '₦32,000',
    stateType: 'awaiting',
    arrivalDate: '20 May 2025',
    footerHighlight: 'Space reserved',
    footerSub: 'arrival pending'
  },
  {
    id: 'CR-2912-M12',
    category: 'active',
    title: '18 crates of Pepper',
    facility: 'FreshKeep Mile 12',
    status: 'checked-in',
    period: '20 May 2025 - 24 May 2025',
    fee: '₦23,040',
    stateType: 'progress',
    daysUsed: '3 of 4 storage days used',
    percentage: 75,
    footerHighlight: '4-10°C',
    footerSub: 'Condition good'
  },
  {
    id: 'CR-2908-M12',
    category: 'active',
    title: '12 crates of Leafy greens',
    facility: 'FreshKeep Mile 12',
    status: 'confirmed',
    period: '20 May 2025 - 23 May 2025',
    fee: '₦11,520',
    stateType: 'awaiting',
    arrivalDate: '20 May 2025',
    footerHighlight: 'Space reserved',
    footerSub: 'arrival pending'
  },
  {
    id: 'CR-3041-M12',
    category: 'upcoming',
    title: '30 crates of Sweet Peppers',
    facility: 'FreshKeep Mile 12',
    status: 'confirmed',
    period: '28 May 2025 - 03 Jun 2025',
    fee: '₦48,000',
    stateType: 'awaiting',
    arrivalDate: '28 May 2025',
    footerHighlight: 'Space reserved',
    footerSub: 'arrival pending'
  },
  {
    id: 'CR-1022-M12',
    category: 'completed',
    title: '25 crates of Carrots',
    facility: 'FreshKeep Mile 12',
    status: 'completed',
    period: '02 May 2025 - 08 May 2025',
    fee: '₦36,500',
    stateType: 'progress',
    daysUsed: '6 of 6 storage days used',
    percentage: 100,
    footerHighlight: 'Checked out',
    footerSub: 'No pending fees'
  }
];

const bookingListEl = document.getElementById('bookingList');
const tabButtons = document.querySelectorAll('.tab-btn');

function renderBookings(filter = 'active') {
  const filtered = bookingsData.filter(item => item.category === filter);

  bookingListEl.innerHTML = filtered.map(item => {
    const middleBlock = item.stateType === 'awaiting'
      ? `
        <div class="arrival-alert">
          <i class="fa-solid fa-box-open"></i>
          <div>
            <span class="arrival-alert-title">Awaiting produce arrival</span>
            <span class="arrival-alert-sub">Check-in scheduled for ${item.arrivalDate}</span>
          </div>
        </div>
      `
      : `
        <div class="storage-progress">
          <div class="progress-labels">
            <span>${item.daysUsed}</span>
            <span>${item.percentage}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${item.percentage}%"></div>
          </div>
        </div>
      `;

    return `
      <article class="booking-card">
        <div class="booking-top">
          <div class="produce-info">
            <div class="produce-badge">
              <i class="fa-regular fa-snowflake"></i>
            </div>
            <div>
              <h4 class="produce-name">${item.title}</h4>
              <span class="facility-name">${item.facility}</span>
            </div>
          </div>
          <span class="status-pill">${item.status}</span>
        </div>

        <div class="booking-meta-strip">
          <div class="meta-item">
            <span>Booking code</span>
            <span>${item.id}</span>
          </div>
          <div class="meta-item">
            <span>Storage period</span>
            <span>${item.period}</span>
          </div>
          <div class="meta-item">
            <span>Total fee</span>
            <span>${item.fee}</span>
          </div>
        </div>

        ${middleBlock}

        <div class="booking-footer">
          <div class="temp-status">
            <i class="fa-regular fa-snowflake"></i>
            ${item.footerHighlight} <span>· ${item.footerSub}</span>
          </div>
          <a href="#" class="manage-link" onclick="handleManage('${item.id}'); return false;">Manage storage</a>
        </div>
      </article>
    `;
  }).join('');
}

// Tab switching
tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    tabButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderBookings(btn.dataset.filter);
  });
});

// Sidebar navigation active toggle
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
  });
});

function handleManage(bookingId) {
  alert(`Opening storage management panel for ${bookingId}`);
}

document.getElementById('findStorageBtn').addEventListener('click', () => {
  alert('Navigating to nearby cold storage facilities...');
});

document.getElementById('viewBookingBtn').addEventListener('click', () => {
  handleManage('CR-1105-M12');
});

// Initial render
renderBookings('active');
