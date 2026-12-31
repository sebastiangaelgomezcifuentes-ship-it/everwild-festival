// ===== 1. HEADER: cambia de transparente a sólido al hacer scroll =====
const header = document.getElementById("header");
window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 50);
});

// ===== 2. MENÚ HAMBURGUESA =====
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");

function toggleMenu(forceClose = false) {
  const open = forceClose ? false : !nav.classList.contains("open");
  nav.classList.toggle("open", open);
  burger.classList.toggle("active", open);
  burger.setAttribute("aria-expanded", open);
  document.body.classList.toggle("no-scroll", open);
}

burger.addEventListener("click", () => toggleMenu());
// Cierra el menú al tocar un enlace
document.querySelectorAll(".nav__link").forEach(link =>
  link.addEventListener("click", () => toggleMenu(true))
);

// ===== 3. CALCULADORA DE BOLETOS =====
const DISCOUNT_MIN = 4;     // a partir de cuántos boletos aplica descuento
const DISCOUNT_RATE = 0.10; // 10%
const FEE_RATE = 0.08;      // 8% cargo por servicio
const MAX_QTY = 10;

const qtyInput = document.getElementById("qty");
const typeInputs = document.querySelectorAll('input[name="type"]');
const money = n => "$" + Math.round(n).toLocaleString("es-MX");

function calculate() {
  let qty = parseInt(qtyInput.value, 10);
  if (isNaN(qty) || qty < 1) qty = 1;
  if (qty > MAX_QTY) qty = MAX_QTY;
  qtyInput.value = qty;

  const selected = document.querySelector('input[name="type"]:checked');
  const price = Number(selected.value);

  const subtotal = price * qty;
  const discount = qty >= DISCOUNT_MIN ? subtotal * DISCOUNT_RATE : 0;
  const fee = (subtotal - discount) * FEE_RATE;
  const total = subtotal - discount + fee;

  document.getElementById("sumLabel").textContent = `${selected.dataset.name} × ${qty}`;
  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("discount").textContent = "−" + money(discount);
  document.getElementById("discountRow").classList.toggle("show", discount > 0);
  document.getElementById("fee").textContent = money(fee);

  const totalEl = document.getElementById("total");
  totalEl.textContent = money(total);
  totalEl.classList.add("bump");
  setTimeout(() => totalEl.classList.remove("bump"), 300);

  return { name: selected.dataset.name, qty, total };
}

document.getElementById("plus").addEventListener("click", () => {
  qtyInput.value = Math.min(MAX_QTY, Number(qtyInput.value) + 1);
  calculate();
});
document.getElementById("minus").addEventListener("click", () => {
  qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
  calculate();
});
qtyInput.addEventListener("change", calculate);
typeInputs.forEach(input => input.addEventListener("change", calculate));

// Cambia este link por el evento real en Ticketmaster cuando exista
const TICKETMASTER_URL = "https://www.ticketmaster.com.mx/";

document.getElementById("buyBtn").addEventListener("click", () => {
  const { name, qty, total } = calculate();
  document.getElementById("buyMsg").textContent =
    `${qty} boleto(s) ${name} · ${money(total)}. Te estamos llevando a Ticketmaster…`;
  // Abre Ticketmaster en otra pestaña después de un instante
  setTimeout(() => window.open(TICKETMASTER_URL, "_blank", "noopener"), 700);
});

calculate();

// ===== 4. INFORMACIÓN DE ARTISTAS (modal) =====
const artists = {
  paramore: {
    img: "paramore.jpg", // FOTO DEL MODAL
    audio: "paramore.mp3", // AUDIO DEL ARTISTA
    meta: "Viernes · Headliner",
    name: "Paramore",
    bio: "Banda de rock formada en Franklin, Tennessee, liderada por Hayley Williams. Pasaron del pop-punk a un sonido más new wave sin perder la energía en vivo.",
    songs: ["Misery Business", "Ain't It Fun", "This Is Why"],
    c1: "#ff4d2e", c2: "#1a0a05"
  },
  billie: {
    img: "billie.jpg", // FOTO DEL MODAL
    audio: "billie.mp3", // AUDIO DEL ARTISTA
    meta: "Sábado · Headliner",
    name: "Billie Eilish",
    bio: "Cantautora de Los Ángeles que compone y produce junto a su hermano Finneas. Su estilo mezcla pop oscuro, susurros y bajos profundos.",
    songs: ["bad guy", "Happier Than Ever", "BIRDS OF A FEATHER"],
    c1: "#9cff3b", c2: "#0a1205"
  },
  joji: {
    img: "joji.jpg", // FOTO DEL MODAL
    audio: "joji.mp3", // AUDIO DEL ARTISTA
    meta: "Domingo · Headliner",
    name: "Joji",
    bio: "Artista japonés-australiano conocido por su sonido lo-fi melancólico, entre el R&B y el pop alternativo.",
    songs: ["Glimpse of Us", "SLOW DANCING IN THE DARK", "Sanctuary"],
    c1: "#6a8cff", c2: "#05081a"
  },
  turnstile: {
    img: "laufey.jpg", // FOTO DEL MODAL
    audio: "laufey.mp3", // AUDIO DEL ARTISTA
    meta: "Viernes",
    name: "Laufey",
    bio: "Cantautora islandesa que mezcla jazz, pop y música clásica. Toca violonchelo, guitarra y piano, y su voz recuerda a las grandes cantantes de jazz.",
    songs: ["From the Start", "Valentine", "Falling Behind"],
    c1: "#ffd23b", c2: "#151005"
  },
  wolfalice: {
    img: "gorillaz.jpg", // FOTO DEL MODAL
    audio: "gorillaz.mp3", // AUDIO DEL ARTISTA
    meta: "Sábado",
    name: "Gorillaz",
    bio: "Banda virtual creada por Damon Albarn y el ilustrador Jamie Hewlett. Sus integrantes son personajes animados y su música mezcla rock alternativo, hip hop y electrónica.",
    songs: ["Feel Good Inc.", "Clint Eastwood", "On Melancholy Hill"],
    c1: "#ff3b8d", c2: "#14050c"
  },
  beabadoobee: {
    img: "tameimpala.jpg", // FOTO DEL MODAL
    audio: "tameimpala.mp3", // AUDIO DEL ARTISTA
    meta: "Domingo",
    name: "Tame Impala",
    bio: "Proyecto del australiano Kevin Parker, que compone, toca y produce casi todo él solo. Rock psicodélico con sintetizadores y mucho groove.",
    songs: ["The Less I Know the Better", "Let It Happen", "Borderline"],
    c1: "#c8a2ff", c2: "#0d0814"
  }
};

const modal = document.getElementById("modal");

// ===== 4b. AUDIO DEL ARTISTA (dentro del modal) =====
const artistAudio = new Audio();
artistAudio.preload = "metadata";
const audioBox = document.getElementById("modalAudio");
const audioBtn = document.getElementById("audioBtn");
const audioBar = document.getElementById("audioBar");
const audioFill = document.getElementById("audioFill");
const audioTime = document.getElementById("audioTime");
const audioLabel = document.getElementById("audioLabel");
const fmtTime = t => {
  if (!isFinite(t)) t = 0;
  return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(Math.floor(t % 60)).padStart(2, "0");
};

function loadArtistAudio(a) {
  artistAudio.pause();
  audioBox.classList.remove("is-missing", "is-playing");
  audioFill.style.width = "0%";
  audioTime.textContent = "00:00";
  audioLabel.textContent = "Escuchar a " + a.name;
  if (!a.audio) { audioBox.classList.add("is-missing"); return; }
  artistAudio.src = a.audio;
  artistAudio.load();
}

artistAudio.addEventListener("error", () => {
  if (!artistAudio.getAttribute("src")) return;
  audioBox.classList.add("is-missing");
  audioLabel.textContent = "Falta el audio: " + artistAudio.getAttribute("src");
});
artistAudio.addEventListener("loadedmetadata", () => { audioTime.textContent = fmtTime(artistAudio.duration); });
artistAudio.addEventListener("timeupdate", () => {
  const d = artistAudio.duration;
  audioFill.style.width = (d ? (artistAudio.currentTime / d) * 100 : 0) + "%";
  audioTime.textContent = fmtTime(artistAudio.currentTime);
});
artistAudio.addEventListener("play", () => {
  audioBox.classList.add("is-playing");
  const v = document.getElementById("festVideo");
  if (v && !v.paused) v.pause(); // solo suena una cosa a la vez
});
artistAudio.addEventListener("pause", () => audioBox.classList.remove("is-playing"));
artistAudio.addEventListener("ended", () => { artistAudio.currentTime = 0; });

audioBtn.addEventListener("click", () => {
  if (audioBox.classList.contains("is-missing")) return;
  artistAudio.paused ? artistAudio.play().catch(() => {}) : artistAudio.pause();
});
audioBar.addEventListener("click", e => {
  if (!artistAudio.duration) return;
  const r = audioBar.getBoundingClientRect();
  artistAudio.currentTime = ((e.clientX - r.left) / r.width) * artistAudio.duration;
});

function openModal(key) {
  const a = artists[key];
  if (!a) return;
  document.getElementById("modalMeta").textContent = a.meta;
  document.getElementById("modalName").textContent = a.name;
  document.getElementById("modalBio").textContent = a.bio;
  document.getElementById("modalSongs").innerHTML = a.songs.map(s => `<li>${s}</li>`).join("");
  const img = document.getElementById("modalImg");
  // Si no existe la foto del modal, usa la misma foto de la tarjeta
  const cardImg = document.querySelector(`.artist[data-artist="${key}"] img`);
  const fallback = cardImg ? cardImg.getAttribute("src") : "";
  img.innerHTML = "";
  const pic = new Image();
  pic.alt = a.name;
  pic.onerror = () => {
    if (fallback && pic.getAttribute("src") !== fallback) pic.src = fallback;
    else pic.remove();
  };
  pic.src = a.img;
  img.appendChild(pic);
  loadArtistAudio(a);
  img.style.setProperty("--c1", a.c1);
  img.style.setProperty("--c2", a.c2);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeModal() {
  artistAudio.pause();
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

document.querySelectorAll(".artist").forEach(card =>
  card.addEventListener("click", () => openModal(card.dataset.artist))
);
modal.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeModal));
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

// ===== 5. TRANSICIONES AL HACER SCROLL =====
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

function startReveals() {
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 0.1}s`;
    observer.observe(el);
  });
}

startReveals();

// ===== 6. FOTOS ARRASTRABLES =====
const board = document.getElementById("board");
let topZ = 10;

board.querySelectorAll(".photo").forEach(photo => {
  let startX, startY, origLeft, origTop;

  photo.addEventListener("pointerdown", e => {
    e.preventDefault();
    photo.setPointerCapture(e.pointerId);
    photo.classList.add("dragging");
    photo.style.zIndex = ++topZ; // la foto que agarras queda hasta arriba
    startX = e.clientX;
    startY = e.clientY;
    origLeft = photo.offsetLeft;
    origTop = photo.offsetTop;
  });

  photo.addEventListener("pointermove", e => {
    if (!photo.classList.contains("dragging")) return;
    // No deja que la foto se salga del tablero
    const maxX = board.clientWidth - photo.offsetWidth;
    const maxY = board.clientHeight - photo.offsetHeight;
    const x = Math.max(0, Math.min(maxX, origLeft + e.clientX - startX));
    const y = Math.max(0, Math.min(maxY, origTop + e.clientY - startY));
    photo.style.left = x + "px";
    photo.style.top = y + "px";
  });

  const drop = () => photo.classList.remove("dragging");
  photo.addEventListener("pointerup", drop);
  photo.addEventListener("pointercancel", drop);
});

// ===== 7. VIDEO DE LA SECCIÓN FOTOS =====
const festVideo = document.getElementById("festVideo");
if (festVideo) {
  const src = festVideo.querySelector("source");
  (src || festVideo).addEventListener("error", () =>
    document.getElementById("videoFrame").classList.add("is-missing")
  );
}
