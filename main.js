/* ==========================================================
   A. PENGATURAN — edit di sini
   Gambar yang dikosongkan ("") otomatis disembunyikan.
   ========================================================== */
const ASSETS = {
  background:  "img/tirai-fix.webp",
  flowerA:     "img/anggrek-fix.webp",
  flowerB:     "img/anggrek-fix.webp",
  bride:       "img/mempelai-wanita.webp",
  groom:       "img/mempelai-pria.webp",
  couple:      "img/kapel.webp",
  card:        "img/kartu.webp",
  amplopnutup: "img/amplop-nutup.webp",
  amplopbuka:  "img/amplop-buka.webp",
  rendalengkung: "img/rendalengkung.webp",
  rendakotak: "img/rendakotak.webp",
  music:       "audio/beksondd.mpeg"   // kosongkan "" untuk menonaktifkan backsound
};

/* Google Maps: cukup ubah teks pencarian. Jika punya link "Bagikan" dari
   Google Maps, tempel di `link` agar tombol membuka titik yang persis. */
const MAP = {
  query: "kp. Cipaeh gebang Ds. Cibetok kec. Gunung kaler",
  link: "https://maps.app.goo.gl/QbTNC93GRqwEco2C6"
};

/* ==========================================================
   B. PASANG GAMBAR (rasio tiap gambar dibaca otomatis)
   ========================================================== */
document.querySelectorAll(".slot").forEach((slot) => {
  const url = ASSETS[slot.dataset.asset];
  if (!url) { slot.classList.add("empty"); return; }
  const img = new Image();
  img.alt = slot.dataset.label || "";
  img.onload = () => {
    const r = img.naturalWidth / img.naturalHeight;
    if (slot.classList.contains("card-bg")) slot.parentElement.style.setProperty("--ar", r);
    else { slot.style.aspectRatio = r; slot.style.setProperty("--ar", r); }
    requestAnimationFrame(() => window.fit && fit());
  };
  img.onerror = () => slot.classList.add("empty");
  img.src = url;
  slot.append(img);
});
if (ASSETS.background) {
  document.querySelectorAll(".curtain").forEach((el) => el.style.backgroundImage = `url("${ASSETS.background}")`);
}

/* Google Maps */
const q = encodeURIComponent(MAP.query);
document.querySelectorAll("[data-map-frame]").forEach((f) => f.src = `https://maps.google.com/maps?q=${q}&z=15&output=embed`);
document.querySelectorAll("[data-map-link]").forEach((a) => a.href = MAP.link || `https://www.google.com/maps/search/?api=1&query=${q}`);

/* ==========================================================
   C. BINGKAI RENDA (slide ayat)
   ========================================================== */
function svgEl(tag, attrs) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
}
function buildLace(svg) {
  const [, , w, h] = svg.getAttribute("viewBox").split(" ").map(Number);
  const cx = w / 2, cy = h / 2, rx = w / 2 - 10, ry = h / 2 - 10;
  const pts = Array.from({ length: 34 }, (_, i) => {
    const a = (i / 34) * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
  const g = svgEl("g", {});
  pts.forEach(([x, y]) => g.append(svgEl("circle", { cx: x, cy: y, r: 9, fill: "#f4e8e0" })));
  g.append(svgEl("ellipse", { cx, cy, rx: rx - 2, ry: ry - 2, fill: "#f4e8e0" }));
  g.append(svgEl("ellipse", { cx, cy, rx: rx - 14, ry: ry - 14, fill: "none", stroke: "#cbbab0", "stroke-width": 1, "stroke-dasharray": "2 3" }));
  pts.forEach(([x, y]) => g.append(svgEl("circle", { cx: x, cy: y, r: 3.2, fill: "#2b2a22" })));
  g.append(svgEl("ellipse", { cx, cy, rx: rx - 20, ry: ry - 20, fill: "#fdf2ec" }));
  svg.append(g);
}
document.querySelectorAll("[data-lace]").forEach(buildLace);

/* ==========================================================
   BACKSOUND
   Musik mulai saat tamu pertama kali scroll. Tombol: play/pause.
   Saat play ikon berputar, saat pause ikon berhenti.
   ========================================================== */
(function () {
  const btn = document.getElementById("musicBtn");
  if (!ASSETS.music) { btn.remove(); return; }

  const music = new Audio(ASSETS.music);
  music.loop = true; music.volume = 0.6; music.preload = "auto";

  let userPaused = false;     // true jika tamu menjeda sendiri
  let resumeOnShow = false;
  let trying = false;

  const setState = (on) => {
    btn.classList.toggle("playing", on);
    btn.setAttribute("aria-pressed", on);
    btn.setAttribute("aria-label", on ? "Jeda musik" : "Putar musik");
  };

  const evs = ["scroll", "wheel", "touchmove", "touchend", "pointerdown", "keydown", "click"];
  const stopListening = () => evs.forEach((n) => removeEventListener(n, tryStart));

  function play() {
    return music.play()
      .then(() => { setState(true); stopListening(); })
      .catch(() => setState(false));
  }

  function tryStart(e) {
    if (userPaused || trying) return;
    if (e && e.target.closest && e.target.closest("#musicBtn")) return;
    trying = true;
    play().finally(() => { trying = false; });
  }

  // Coba mulai saat scroll pertama. Jika browser menolak, dicoba lagi
  // pada gerakan berikutnya (termasuk ketukan/klik) sampai berhasil.
  evs.forEach((n) => addEventListener(n, tryStart, { passive: true }));
  play();   // langsung berbunyi jika browser mengizinkan

  window.startMusic = () => { userPaused = false; play(); };   // dipanggil tombol "Buka Undangan"

  btn.addEventListener("click", () => {
    if (music.paused) { userPaused = false; play(); }
    else { userPaused = true; music.pause(); setState(false); stopListening(); }
  });

  document.addEventListener("visibilitychange", () => {   // jeda saat tab ditinggal
    if (document.hidden) { resumeOnShow = !music.paused; music.pause(); setState(false); }
    else if (resumeOnShow) { play(); }
  });

  music.addEventListener("error", () => btn.remove());     // file tidak ditemukan
})();

/* Auto-fit: kecilkan isi kartu otomatis jika melebihi area dalam kartu */
function fit() {
  document.querySelectorAll(".card-text, .card-center, .lace-text").forEach((el) => {
    const gap = parseFloat(getComputedStyle(el).rowGap) || 0;
    const kids = [...el.children];
    const h = kids.reduce((n, c) => {
      const m = getComputedStyle(c);
      return n + c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom);
    }, 0) + gap * Math.max(0, kids.length - 1);
    const w = Math.max(1, ...kids.map((c) => c.scrollWidth));
    el.style.scale = Math.min(1, el.clientHeight / h, el.clientWidth / w).toFixed(3);
  });
}
addEventListener("load", fit);
let lastW = innerWidth, fitTimer;
addEventListener("resize", () => {
  if (innerWidth === lastW) return;          // tinggi berubah karena bar alamat HP: abaikan
  lastW = innerWidth;
  clearTimeout(fitTimer); fitTimer = setTimeout(fit, 150);
});
addEventListener("orientationchange", () => setTimeout(() => { lastW = innerWidth; fit(); }, 350));
if (document.fonts) document.fonts.ready.then(fit);
fit();

/* ==========================================================
   D. ANIMASI SCROLL & NAVIGASI
   ========================================================== */
const slides = [...document.querySelectorAll(".slide")];
let ticking = false;
function updateSlides() {
  const vh = window.innerHeight;
  const rects = slides.map((s) => s.getBoundingClientRect());   // baca semua dulu (tanpa layout berulang)
  slides.forEach((s, i) => {
    const r = rects[i];
    if (r.bottom < -vh * .2 || r.top > vh * 1.2) return;        // di luar layar: lewati
    const v = Math.min(1, Math.abs(r.top / vh)).toFixed(2);
    if (s._abs !== v) { s._abs = v; s.style.setProperty("--abs", v); }
  });
  ticking = false;
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(updateSlides); } }, { passive: true });
addEventListener("resize", updateSlides);
addEventListener("orientationchange", updateSlides);
updateSlides();

const dots = document.getElementById("dots");
const dotBtns = slides.map((s) => {
  const b = document.createElement("button");
  b.setAttribute("aria-label", s.dataset.title);
  b.addEventListener("click", () => s.scrollIntoView({ behavior: "smooth" }));
  dots.append(b);
  return b;
});
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    e.target.classList.toggle("active", e.isIntersecting);
    if (e.isIntersecting) dotBtns.forEach((b, i) => b.classList.toggle("on", slides[i] === e.target));
  });
}, { threshold: 0, rootMargin: "-45% 0px -45% 0px" });
slides.forEach((s) => io.observe(s));
/* ==========================================================
   KUNCI SCROLL DI COVER — dibuka dengan tombol "Buka Undangan"
   ========================================================== */
history.scrollRestoration = "manual";   // jangan kembali ke posisi scroll sebelumnya saat refresh
scrollTo(0, 0);
document.documentElement.classList.add("locked");

document.getElementById("openBtn").addEventListener("click", () => {
  document.documentElement.classList.remove("locked");
  if (window.startMusic) window.startMusic();                        // putar musik
  document.getElementById("amplop").scrollIntoView({ behavior: "smooth" });
});

/* ==========================================================
   GIFT: salin nomor rekening
   ========================================================== */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // cadangan untuk browser/halaman yang tidak mengizinkan clipboard API (mis. file://)
    const t = document.createElement("textarea");
    t.value = text;
    t.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.append(t); t.focus(); t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    t.remove();
    return ok;
  }
}

document.querySelectorAll(".acc").forEach((acc) => {
  const btn = acc.querySelector(".copy-btn");
  btn.addEventListener("click", async () => {
    const ok = await copyText(acc.dataset.number);
    btn.textContent = ok ? "Tersalin ✓" : "Salin manual";
    btn.classList.toggle("done", ok);
    setTimeout(() => { btn.textContent = "Salin nomor"; btn.classList.remove("done"); }, 2000);
  });
});

/* ==========================================================
   KEHADIRAN & UCAPAN (Google Sheets lewat Apps Script)
   ========================================================== */
const API_URL = "https://script.google.com/macros/s/AKfycbzGLM-vEPjRNrAJkn7nCHcAA7bLRPKSixpS9SnrbfJdxlla8hQH2xT_anBGilNyGAgY/exec";   // URL /exec dari langkah 1

const form = document.getElementById("rsvpForm");
const statusEl = document.getElementById("rsvpStatus");
const wishList = document.getElementById("wishList");

const say = (msg, isErr) => { statusEl.textContent = msg; statusEl.classList.toggle("err", !!isErr); };
const toggleJumlah = () => { document.getElementById("jumlahWrap").hidden = form.kehadiran.value !== "Hadir"; };

// Nama otomatis terisi dari link, mis. undangan.html?to=Budi
const to = new URLSearchParams(location.search).get("to");
if (to) form.nama.value = to;

form.addEventListener("change", toggleJumlah);
toggleJumlah();

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (form.website.value) return;                       // jebakan bot
  if (!form.kehadiran.value) return say("Pilih kehadiran dulu ya.", true);
  const btn = form.querySelector("[type=submit]");
  btn.disabled = true; say("Mengirim…");
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },   // agar tidak kena preflight CORS
      body: JSON.stringify({
        nama: form.nama.value, kehadiran: form.kehadiran.value,
        jumlah: form.jumlah.value, pesan: form.pesan.value
      })
    });
    const r = await res.json();
    if (!r.ok) throw new Error(r.error);
    say("Terima kasih! Konfirmasi Anda sudah terkirim.");
    form.reset(); toggleJumlah(); loadWishes();
  } catch (err) {
    console.error("RSVP gagal:", err);
    say("Gagal mengirim: " + (err && err.message ? err.message : "periksa koneksi") , true);
  } finally {
    btn.disabled = false;
  }
});

async function loadWishes() {
  if (API_URL.startsWith("PASTE")) { wishList.textContent = "Belum terhubung ke database."; return; }
  try {
    const res = await fetch(API_URL);
    const r = await res.json();
    wishList.textContent = "";
    if (!r.data.length) { wishList.textContent = "Belum ada ucapan. Jadilah yang pertama!"; return; }
    r.data.forEach((w) => {
      const item = document.createElement("article");
      item.className = "wish";
      const h = document.createElement("h4");  h.textContent = w.nama;       // textContent = aman dari XSS
      const tag = document.createElement("span"); tag.textContent = w.kehadiran;
      const p = document.createElement("p");   p.textContent = w.pesan;
      item.append(h, tag, p);
      wishList.append(item);
    });
  } catch {
    wishList.textContent = "Ucapan belum bisa dimuat.";
  }
}
loadWishes();

/* Saat mengisi form di HP, matikan scroll-snap agar halaman tidak melompat ketika keyboard muncul */
form.addEventListener("focusin", () => document.documentElement.classList.add("typing"));
form.addEventListener("focusout", () => document.documentElement.classList.remove("typing"));