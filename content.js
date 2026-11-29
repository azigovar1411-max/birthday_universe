/* =====================================================================
   ВСЁ СОДЕРЖАНИЕ САЙТА — ЗДЕСЬ. Меняйте только тексты и пути в кавычках.
   Логику (main.js) трогать не нужно.
   Если файла нет по указанному пути, сайт автоматически покажет
   красивую SVG-заглушку — ничего не сломается.
   ===================================================================== */
window.CONTENT = {

  /* ---------- Экран входа ---------- */
  intro: {
    eyebrow: "[ надпись над заголовком ]",
    title:   "[ Главный заголовок ]",
    subtitle:"[ Подзаголовок — одна-две строки ]",
    button:  "Открыть эту вселенную",
    hint:    "лучше с наушниками"
  },

  /* ---------- Заголовки секций ---------- */
  sections: {
    letter:  { title: "[ Заголовок письма ]",   lead: "[ короткая строка ]", hint: "нажмите на конверт" },
    bouquet: { title: "[ Заголовок букета ]",   lead: "[ короткая строка ]", kicker: "Я люблю тебя за…" },
    gallery: { title: "[ Заголовок галереи ]",  lead: "[ короткая строка ]", add: "+ добавить фото (только на этом устройстве)" },
    stars:   { title: "[ Заголовок созвездия ]",lead: "[ короткая строка ]" },
    wish:    { title: "[ Заголовок финала ]",   lead: "[ короткая строка ]", button: "Загадать желание" }
  },

  /* ---------- Письмо ---------- */
  letter: {
    greeting: "[ Обращение, например: Дорогой ... ]",
    paragraphs: [
      "[ Абзац 1 — впишите свой текст. ]",
      "[ Абзац 2 — абзацев может быть сколько угодно. ]",
      "[ Абзац 3 ]"
    ],
    signature: "[ Подпись ]"
  },

  /* ---------- Букет: 5 цветов, 5 фото, 5 причин ----------
     Фото кладите в assets/images/bouquet/ */
  bouquet: [
    { photo: "assets/images/bouquet/1.jpg", reason: "[ причина 1 ]" },
    { photo: "assets/images/bouquet/2.jpg", reason: "[ причина 2 ]" },
    { photo: "assets/images/bouquet/3.jpg", reason: "[ причина 3 ]" },
    { photo: "assets/images/bouquet/4.jpg", reason: "[ причина 4 ]" },
    { photo: "assets/images/bouquet/5.jpg", reason: "[ причина 5 ]" }
  ],

  /* ---------- Галерея ----------
     type: "photo" | "video"
     size: "big" | "tall" | "wide" | "sq"  (форма плитки в сетке)
     Фото: assets/images/gallery/   Видео: assets/videos/ (mp4, лучше H.264)
     Для видео можно указать poster — картинку-превью.
     Чтобы добавить фото — скопируйте любую строку и поменяйте путь. */
  gallery: [
    { type: "photo", src: "assets/images/gallery/01.jpg", caption: "[ подпись ]", size: "big"  },
    { type: "photo", src: "assets/images/gallery/02.jpg", caption: "[ подпись ]", size: "tall" },
    { type: "video", src: "assets/videos/video1.mp4", poster: "assets/images/gallery/video1.jpg", caption: "[ видео 1 ]", size: "wide" },
    { type: "photo", src: "assets/images/gallery/03.jpg", caption: "[ подпись ]", size: "sq"   },
    { type: "photo", src: "assets/images/gallery/04.jpg", caption: "[ подпись ]", size: "sq"   },
    { type: "photo", src: "assets/images/gallery/05.jpg", caption: "[ подпись ]", size: "tall" },
    { type: "photo", src: "assets/images/gallery/06.jpg", caption: "[ подпись ]", size: "wide" },
    { type: "video", src: "assets/videos/video2.mp4", poster: "assets/images/gallery/video2.jpg", caption: "[ видео 2 ]", size: "sq" },
    { type: "photo", src: "assets/images/gallery/07.jpg", caption: "[ подпись ]", size: "sq"   },
    { type: "photo", src: "assets/images/gallery/08.jpg", caption: "[ подпись ]", size: "wide" },
    { type: "video", src: "assets/videos/video3.mp4", poster: "assets/images/gallery/video3.jpg", caption: "[ видео 3 ]", size: "tall" }
  ],

  /* ---------- Звёзды (отсылка к космосу) ----------
     x, y — положение на карте в процентах (0–100).
     Звёзды соединяются линиями по порядку. */
  stars: {
    prompt: { title: "[ подсказка ]", text: "Нажмите на звезду." },
    items: [
      { x: 12, y: 62, title: "[ звезда 1 ]", text: "[ воспоминание или внутренняя шутка 1 ]" },
      { x: 28, y: 30, title: "[ звезда 2 ]", text: "[ воспоминание или внутренняя шутка 2 ]" },
      { x: 44, y: 48, title: "[ звезда 3 ]", text: "[ воспоминание или внутренняя шутка 3 ]" },
      { x: 58, y: 18, title: "[ звезда 4 ]", text: "[ воспоминание или внутренняя шутка 4 ]" },
      { x: 72, y: 56, title: "[ звезда 5 ]", text: "[ воспоминание или внутренняя шутка 5 ]" },
      { x: 86, y: 28, title: "[ звезда 6 ]", text: "[ воспоминание или внутренняя шутка 6 ]" },
      { x: 64, y: 82, title: "[ звезда 7 ]", text: "[ воспоминание или внутренняя шутка 7 ]" }
    ],
    /* едва заметные символы на карте; подсказка появляется при наведении/нажатии */
    hidden: [
      { x: 20, y: 80, glyph: "ħ",   hint: "[ скрытая деталь ]" },
      { x: 38, y: 12, glyph: "∞",   hint: "[ скрытая деталь ]" },
      { x: 78, y: 8,  glyph: "Σ",   hint: "[ скрытая деталь ]" },
      { x: 92, y: 74, glyph: "λ",   hint: "[ скрытая деталь ]" },
      { x: 6,  y: 22, glyph: "√−1", hint: "[ скрытая деталь ]" }
    ]
  },

  /* ---------- Финал ---------- */
  finalText: "[ Финальная надпись ]",

  /* ---------- Музыка ---------- */
  music: { src: "assets/audio/music.mp3", volume: 0.5 }
};
