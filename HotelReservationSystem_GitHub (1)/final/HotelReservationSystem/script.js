const form = document.getElementById("reservationForm");
const checkin = document.getElementById("checkin");
const checkout = document.getElementById("checkout");
const roomType = document.getElementById("roomType");
const bookingList = document.getElementById("bookingList");
const savedCount = document.getElementById("savedCount");
const toast = document.getElementById("toast");
const sidebar = document.getElementById("sidebar");

const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
checkin.min = localDate;
checkout.min = localDate;

checkin.addEventListener("change", () => {
  checkout.min = checkin.value || localDate;
  if (checkout.value && checkout.value <= checkin.value) checkout.value = "";
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 3000);
}

function getBookings() {
  try { return JSON.parse(localStorage.getItem("sheratonAddisBookings") || "[]"); }
  catch { return []; }
}

function saveBookings(bookings) {
  localStorage.setItem("sheratonAddisBookings", JSON.stringify(bookings));
}

function renderBookings() {
  const bookings = getBookings();
  savedCount.textContent = `${bookings.length} ${bookings.length === 1 ? "booking" : "bookings"}`;
  if (!bookings.length) {
    bookingList.innerHTML = '<div class="empty-state">Your saved reservations will appear here.</div>';
    return;
  }
  bookingList.innerHTML = bookings.slice().reverse().map(item => `
    <article class="booking-item">
      <div><strong>${escapeHTML(item.room)} — ${escapeHTML(item.fullName)}</strong><small>${escapeHTML(item.checkin)} → ${escapeHTML(item.checkout)} · ${escapeHTML(item.guests)}</small><small>${escapeHTML(item.phone)} · ${escapeHTML(item.email)}</small><small>${escapeHTML(item.address)}</small></div>
      <span class="booking-status">Saved</span>
    </article>`).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  if (!checkin.value || !checkout.value || checkout.value <= checkin.value) {
    showToast("Please choose a check-out date after check-in.");
    checkout.focus();
    return;
  }
  const booking = {
    room: roomType.value,
    fullName: document.getElementById("fullName").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    address: document.getElementById("address").value.trim(),
    checkin: checkin.value,
    checkout: checkout.value,
    guests: document.getElementById("guests").value,
    email: document.getElementById("email").value.trim(),
    createdAt: new Date().toISOString()
  };
  const bookings = getBookings();
  bookings.push(booking);
  saveBookings(bookings);
  renderBookings();
  form.reset();
  checkin.min = localDate;
  checkout.min = localDate;
  showToast("Reservation saved in this browser.");
  document.getElementById("bookings").scrollIntoView({ behavior: "smooth" });
});

document.querySelectorAll(".small-book").forEach(button => {
  button.addEventListener("click", () => {
    roomType.value = button.dataset.room;
    document.getElementById("booking-form").scrollIntoView({ behavior: "smooth" });
    showToast(`${button.dataset.room} selected. Complete the form to reserve.`);
  });
});

document.getElementById("menuToggle").addEventListener("click", () => sidebar.classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
    sidebar.classList.remove("open");
  });
});
document.addEventListener("click", event => {
  if (window.innerWidth <= 700 && sidebar.classList.contains("open") &&
      !sidebar.contains(event.target) && !event.target.closest("#menuToggle")) {
    sidebar.classList.remove("open");
  }
});
renderBookings();
