// Настройки сайта. Здесь можно менять подписи, причины и секреты.
const reasons = [
  { image: "images/bouquet/reason-1.svg", text: "[Напиши первую причину, за что ты любишь этого человека.]" },
  { image: "images/bouquet/reason-2.svg", text: "[Напиши вторую причину.]" },
  { image: "images/bouquet/reason-3.svg", text: "[Напиши третью причину.]" },
  { image: "images/bouquet/reason-4.svg", text: "[Напиши четвёртую причину.]" },
  { image: "images/bouquet/reason-5.svg", text: "[Напиши пятую причину.]" }
];

const starSecrets = [
  "Тут можно оставить вашу внутреннюю шутку или фразу, которую поймёте только вы.",
  "Маленькая отсылка к «Теории большого взрыва»: даже у самой большой вселенной есть любимые люди.",
  "Вставь сюда воспоминание, которое до сих пор вызывает улыбку.",
  "Здесь может быть ваше кодовое слово или смешная история.",
  "Напиши что-то, что хочется сохранить только между вами.",
  "И ещё одна звезда для всего, что вы пока только собираетесь пережить."
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Фоновый дождь на canvas
const canvas = $("#rain");
const ctx = canvas.getContext("2d");
let drops = [];
function resizeRain() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drops = Array.from({ length: Math.floor(innerWidth / 7) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    length: 9 + Math.random() * 18,
    speed: 4 + Math.random() * 7,
    opacity: .08 + Math.random() * .22
  }));
}
function drawRain() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  ctx.lineWidth = .7;
  for (const drop of drops) {
    ctx.strokeStyle = `rgba(190,205,225,${drop.opacity})`;
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 2, drop.y + drop.length);
    ctx.stroke();
    drop.y += drop.speed;
    drop.x -= .65;
    if (drop.y > innerHeight + 25) { drop.y = -25; drop.x = Math.random() * innerWidth; }
    if (drop.x < -10) drop.x = innerWidth + 10;
  }
  requestAnimationFrame(drawRain);
}
resizeRain();
window.addEventListener("resize", resizeRain);
drawRain();

// Случайные далёкие вспышки. Звук грома не включается сам, чтобы не пугать.
const stormFlash = $("#stormFlash");
function distantLightning() {
  stormFlash.classList.remove("flash");
  void stormFlash.offsetWidth;
  stormFlash.classList.add("flash");
  setTimeout(() => stormFlash.classList.remove("flash"), 650);
}
setInterval(() => { if (Math.random() > .56) distantLightning(); }, 11500);

// Музыка: положи свой mp3 в audio/music.mp3.
const music = new Audio("audio/music.mp3");
music.loop = true;
music.volume = 0.42;
const musicToggle = $("#musicToggle");
musicToggle.addEventListener("click", async () => {
  try {
    if (music.paused) {
      await music.play();
      $("#musicLabel").textContent = "Выключить музыку";
      $("#soundBars").classList.add("playing");
      musicToggle.setAttribute("aria-label", "Выключить музыку");
    } else {
      music.pause();
      $("#musicLabel").textContent = "Включить музыку";
      $("#soundBars").classList.remove("playing");
      musicToggle.setAttribute("aria-label", "Включить музыку");
    }
  } catch (error) {
    $("#musicLabel").textContent = "Добавь audio/music.mp3";
  }
});

// Письмо
const letterModal = $("#letterModal");
const envelope = $("#openLetter");
function openLetter() {
  envelope.classList.add("open");
  letterModal.classList.add("open");
  letterModal.setAttribute("aria-hidden", "false");
}
function closeLetter() {
  letterModal.classList.remove("open");
  letterModal.setAttribute("aria-hidden", "true");
}
envelope.addEventListener("click", openLetter);
$$("[data-close-letter]").forEach(el => el.addEventListener("click", closeLetter));

// Букет причин
const reasonModal = $("#reasonModal");
$$("[data-flower]").forEach(button => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.flower);
    const item = reasons[index];
    $("#reasonImage").src = item.image;
    $("#reasonText").textContent = item.text;
    $("#reasonNumber").textContent = `${String(index + 1).padStart(2, "0")} / ${String(reasons.length).padStart(2, "0")}`;
    reasonModal.classList.add("open");
    reasonModal.setAttribute("aria-hidden", "false");
  });
});
function closeReason() {
  reasonModal.classList.remove("open");
  reasonModal.setAttribute("aria-hidden", "true");
}
$$("[data-close-reason]").forEach(el => el.addEventListener("click", closeReason));

// Галерея
const galleryImages = [
  "images/gallery/photo-1.svg",
  "images/gallery/photo-2.svg",
  "images/gallery/photo-3.svg",
  "images/gallery/photo-4.svg"
];
const lightbox = $("#lightbox");
$$("[data-gallery]").forEach(button => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.gallery);
    $("#lightboxImage").src = galleryImages[index];
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  });
});
function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
}
$$("[data-close-lightbox]").forEach(el => el.addEventListener("click", closeLightbox));

// Созвездие и личные отсылки
$$("[data-star]").forEach(button => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.star);
    $("#starMessage").textContent = starSecrets[index];
    button.classList.add("chosen");
    setTimeout(() => button.classList.remove("chosen"), 700);
  });
});

// Финальная кнопка: сильная вспышка и осенние листья
const wishButton = $("#wishButton");
wishButton.addEventListener("click", () => {
  distantLightning();
  setTimeout(distantLightning, 180);
  $("#wishAfter").classList.add("visible");
  const rect = wishButton.getBoundingClientRect();
  const leaves = ["🍂", "🍁", "🍃"];
  for (let i = 0; i < 30; i++) {
    const leaf = document.createElement("span");
    leaf.className = "leaf-particle";
    leaf.textContent = leaves[Math.floor(Math.random() * leaves.length)];
    leaf.style.left = (rect.left + rect.width / 2) + "px";
    leaf.style.top = (rect.top + rect.height / 2) + "px";
    leaf.style.setProperty("--x", `${(Math.random() - .5) * 520}px`);
    leaf.style.setProperty("--y", `${(Math.random() - .65) * 520}px`);
    leaf.style.setProperty("--r", `${Math.random() * 900 - 450}deg`);
    leaf.style.animationDelay = `${Math.random() * .25}s`;
    document.body.appendChild(leaf);
    setTimeout(() => leaf.remove(), 3000);
  }
});

// Появление секций и подсветка навигации
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("visible");
  });
}, { threshold: .12 });
$$(".reveal").forEach(el => revealObserver.observe(el));

const sections = $$("main section[id]");
const navLinks = $$(".nav-dot");
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    }
  });
}, { threshold: .45 });
sections.forEach(section => sectionObserver.observe(section));

// Закрытие модальных окон клавишей Escape
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeLetter();
    closeReason();
    closeLightbox();
  }
});
