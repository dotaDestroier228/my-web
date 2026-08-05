/* ============================================================
   Лев — веб-дизайнер. Скрипты сайта.
   ============================================================ */

/* ---------- ОПУБЛИКОВАННЫЕ ОТЗЫВЫ ----------
   Как добавить отзыв, который пришёл тебе в Telegram:
   скопируй блок {name, site, text} и вставь в начало списка.
   Никакого сервера не нужно — сохранил файл, залил на хостинг, отзыв на сайте. */
const REVIEWS = [
  // Пример — замени на настоящие отзывы и удали эту строку:
  {
    name: "Здесь будет имя заказчика",
    site: "https://example.com",
    text: "А здесь — его отзыв о работе. Первый настоящий отзыв появится после первого проекта.",
  },
];

/* Telegram, куда приходят отзывы */
const TG_LINK = "https://t.me/F0r3ver_more";

/* ---------- Появление секций при скролле ---------- */
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-in"));
}

/* ---------- Линия под шапкой при прокрутке ---------- */
const topBar = document.getElementById("top");
function onScroll() {
  topBar.classList.toggle("is-scrolled", window.scrollY > 8);
}
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------- Подсветка пункта меню по текущей секции ---------- */
const anchorLinks = [...document.querySelectorAll('.nav__a[href^="#"]')];
if (anchorLinks.length && "IntersectionObserver" in window) {
  const map = new Map();
  anchorLinks.forEach((a) => {
    const sec = document.querySelector(a.getAttribute("href"));
    if (sec) map.set(sec, a);
  });
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          anchorLinks.forEach((a) => a.removeAttribute("aria-current"));
          const link = map.get(e.target);
          if (link) link.setAttribute("aria-current", "page");
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  map.forEach((_, sec) => spy.observe(sec));
}

/* ---------- Сворачиваемое портфолио ---------- */
const worksToggle = document.getElementById("worksToggle");
const worksFold = document.getElementById("worksFold");

function setWorks(open) {
  if (!worksToggle || !worksFold) return;
  worksFold.classList.toggle("is-open", open);
  worksToggle.setAttribute("aria-expanded", String(open));
  worksToggle.querySelector(".fold-btn__label").textContent = open
    ? "Свернуть портфолио"
    : "Показать работы";
  if (open) {
    worksFold.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
  }
}

if (worksToggle) {
  worksToggle.addEventListener("click", () => {
    setWorks(!worksFold.classList.contains("is-open"));
  });
  document.querySelectorAll('a[href="#works"], a[href$="#works"]').forEach((a) => {
    a.addEventListener("click", () => setWorks(true));
  });
  if (location.hash === "#works") setWorks(true);
}

/* ---------- Выпадающий выбор мессенджера ---------- */
const picks = [...document.querySelectorAll(".pick")];
function closePicks(except) {
  picks.forEach((p) => {
    if (p !== except) {
      p.classList.remove("is-open");
      p.querySelector(".pick__btn").setAttribute("aria-expanded", "false");
    }
  });
}
picks.forEach((p) => {
  const btn = p.querySelector(".pick__btn");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = !p.classList.contains("is-open");
    closePicks(p);
    p.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
  });
});
document.addEventListener("click", () => closePicks());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePicks();
});

/* ---------- Отзывы: отрисовка ---------- */
const grid = document.getElementById("reviewsGrid");
if (grid) {
  if (!REVIEWS.length) {
    grid.innerHTML =
      '<p class="reviews__empty">Отзывов пока нет — ваш может стать первым.</p>';
  } else {
    REVIEWS.forEach((r) => {
      const card = document.createElement("article");
      card.className = "review";

      const text = document.createElement("p");
      text.className = "review__text";
      text.textContent = r.text;

      const meta = document.createElement("div");
      meta.className = "review__meta";

      const name = document.createElement("span");
      name.className = "review__name";
      name.textContent = r.name;

      meta.appendChild(name);

      if (r.site) {
        const a = document.createElement("a");
        a.className = "review__site";
        a.href = r.site;
        a.target = "_blank";
        a.rel = "noopener noreferrer nofollow";
        a.textContent = r.site.replace(/^https?:\/\//, "").replace(/\/$/, "");
        meta.appendChild(a);
      }

      card.appendChild(text);
      card.appendChild(meta);
      grid.appendChild(card);
    });
  }
}

/* ---------- Форма отзыва: без регистрации ----------
   Собирает имя + ссылку + текст, копирует готовое сообщение
   и открывает Telegram Льва — гостю остаётся вставить и отправить. */
const form = document.getElementById("reviewForm");
if (form) {
  const err = document.getElementById("rErr");
  const note = document.getElementById("rNote");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    err.hidden = true;
    note.hidden = true;

    const name = document.getElementById("rName").value.trim();
    const site = document.getElementById("rSite").value.trim();
    const text = document.getElementById("rText").value.trim();

    if (!name || !site || !text) {
      err.textContent = "Заполните, пожалуйста, все три поля.";
      err.hidden = false;
      return;
    }
    if (!/^https?:\/\/.+\..+/.test(site)) {
      err.textContent =
        "Ссылка должна начинаться с https:// — например, https://glow-up-studio.ru";
      err.hidden = false;
      return;
    }

    const message =
      "Отзыв для сайта:\n" +
      "Имя: " + name + "\n" +
      "Сайт: " + site + "\n" +
      "Отзыв: " + text;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message).catch(() => {});
    }
    note.hidden = false;
    window.open(TG_LINK, "_blank", "noopener");
  });
}
