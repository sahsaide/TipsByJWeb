/* script.js */
function setDynamicYear() {
  const yearSpans = document.querySelectorAll("[data-year]");
  const y = new Date().getFullYear();
  yearSpans.forEach(s => (s.textContent = String(y)));
}

function setupMobileNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const links = document.querySelector("[data-nav-links]");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    links.classList.toggle("show");
  });
}

function showTempMessage(el, ms = 2500) {
  if (!el) return;
  el.classList.add("show");
  window.setTimeout(() => el.classList.remove("show"), ms);
}

function setFieldError(inputId, message) {
  const small = document.querySelector(`[data-error-for="${inputId}"]`);
  if (small) small.textContent = message || "";
}

async function loadPlainTextAPI() {
  const el = document.getElementById("apiText");
  if (!el) return;

  try {
    const res = await fetch("https://icanhazdadjoke.com/", {
      headers: { "Accept": "text/plain" }
    });

    if (!res.ok) throw new Error("API request failed");
    const text = await res.text();
    el.textContent = text;
  } catch (err) {
    el.textContent = "API unavailable right now.";
    console.log("API error:", err);
  }
}

const SERVICES = [
  { title: "Gel Manicure", price: "€25", time: "45 min", tags: ["manicure", "gel"] },
  { title: "Gel Removal + New Set", price: "€35", time: "60 min", tags: ["manicure", "gel"] },
  { title: "Acrylic Full Set", price: "€45", time: "90 min", tags: ["manicure", "acrylic"] },
  { title: "Acrylic Refill", price: "€35", time: "60 min", tags: ["manicure", "acrylic"] },
  { title: "Pedicure", price: "€30", time: "60 min", tags: ["pedicure"] },
  { title: "Nail Art Add-on", price: "from €5", time: "10–30 min", tags: ["art"] }
];

function renderServices(list) {
  const grid = document.getElementById("servicesGrid");
  const noMsg = document.getElementById("noServices");
  if (!grid) return;

  grid.innerHTML = "";

  if (!list.length) {
    if (noMsg) noMsg.style.display = "block";
    return;
  }
  if (noMsg) noMsg.style.display = "none";

  list.forEach(s => {
    const card = document.createElement("article");
    card.className = "card card-hover";
    card.innerHTML = `
      <h3>${s.title}</h3>
      <p class="muted">Category: ${s.tags.join(", ")}</p>
      <div class="meta">${s.price} · ${s.time}</div>
    `;
    grid.appendChild(card);
  });
}

function setupServiceFilters() {
  const grid = document.getElementById("servicesGrid");
  if (!grid) return; 

  const chips = document.querySelectorAll(".chip[data-filter]");
  const search = document.getElementById("serviceSearch");

  let activeFilter = "all";
  let searchText = "";

  function applyFilters() {
    const filtered = SERVICES.filter(s => {
      const matchesFilter = activeFilter === "all" ? true : s.tags.includes(activeFilter);
      const q = searchText.trim().toLowerCase();
      const matchesSearch = !q
        ? true
        : (s.title.toLowerCase().includes(q) || s.tags.join(" ").toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });

    renderServices(filtered);
  }

  chips.forEach(btn => {
    btn.addEventListener("click", () => {
      chips.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter || "all";
      applyFilters();
    });
  });

  if (search) {
    search.addEventListener("input", () => {
      searchText = search.value;
      applyFilters();
    });
  }

  renderServices(SERVICES);
}

function setupBookingForm() {
  const form = document.getElementById("bookingForm");
  if (!form) return;

  const success = document.getElementById("bookingSuccess");
  const lastBox = document.getElementById("lastBooking");

  function saveLastBooking(data) {
    localStorage.setItem("tipsbyj_last_booking", JSON.stringify(data));
  }

  function loadLastBooking() {
    const raw = localStorage.getItem("tipsbyj_last_booking");
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      if (lastBox) lastBox.textContent = `${data.name} • ${data.service} • ${data.date} ${data.time}`;
    } catch {}
  }

  loadLastBooking();

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("bName");
    const contact = document.getElementById("bContact");
    const service = document.getElementById("bService");
    const date = document.getElementById("bDate");
    const time = document.getElementById("bTime");
    const notes = document.getElementById("bNotes");

    let ok = true;

    setFieldError("bName", "");
    setFieldError("bContact", "");
    setFieldError("bService", "");
    setFieldError("bDate", "");
    setFieldError("bTime", "");

    if (!name.value.trim()) { setFieldError("bName", "Required"); ok = false; }
    if (!contact.value.trim()) { setFieldError("bContact", "Required"); ok = false; }
    if (!service.value.trim()) { setFieldError("bService", "Required"); ok = false; }
    if (!date.value) { setFieldError("bDate", "Required"); ok = false; }
    if (!time.value) { setFieldError("bTime", "Required"); ok = false; }

    if (!ok) return;

    const payload = {
      name: name.value.trim(),
      contact: contact.value.trim(),
      service: service.value,
      date: date.value,
      time: time.value,
      notes: notes.value.trim()
    };

    saveLastBooking(payload);
    if (lastBox) lastBox.textContent = `${payload.name} • ${payload.service} • ${payload.date} ${payload.time}`;
    showTempMessage(success);
    form.reset();
  });
}

function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const success = document.getElementById("contactSuccess");
  const lastBox = document.getElementById("lastMessage");

  function saveLastMessage(data) {
    localStorage.setItem("tipsbyj_last_message", JSON.stringify(data));
  }

  function loadLastMessage() {
    const raw = localStorage.getItem("tipsbyj_last_message");
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      if (lastBox) lastBox.textContent = `${data.name} (${data.email}): ${data.message}`;
    } catch {}
  }

  loadLastMessage();

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("cName");
    const email = document.getElementById("cEmail");
    const msg = document.getElementById("cMsg");

    let ok = true;
    setFieldError("cName", "");
    setFieldError("cEmail", "");
    setFieldError("cMsg", "");

    if (!name.value.trim()) { setFieldError("cName", "Required"); ok = false; }
    if (!email.value.trim()) { setFieldError("cEmail", "Required"); ok = false; }
    if (!msg.value.trim()) { setFieldError("cMsg", "Required"); ok = false; }

    if (!ok) return;

    const payload = {
      name: name.value.trim(),
      email: email.value.trim(),
      message: msg.value.trim(),
      newsletter: !!document.getElementById("cNews")?.checked
    };

    saveLastMessage(payload);
    if (lastBox) lastBox.textContent = `${payload.name} (${payload.email}): ${payload.message}`;
    showTempMessage(success);
    form.reset();
  });
}

setDynamicYear();
setupMobileNav();
loadPlainTextAPI();
setupServiceFilters();
setupBookingForm();
setupContactForm();
