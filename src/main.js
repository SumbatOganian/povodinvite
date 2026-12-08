import { site } from "./site.config.js";
import { icon, mountIcons } from "./icons.js";
import { clamp, money, escapeHtml, safeWebUrl, phoneUrl } from "./utils.js";

document.querySelectorAll("[data-brand]").forEach((el) => {
  el.textContent = site.name;
});
document.querySelectorAll("[data-price]").forEach((el) => {
  el.textContent = `${el.hasAttribute("data-plus") ? "+" : ""}${money(site.prices[el.dataset.price])}`;
});
document.querySelectorAll("[data-standard-time]").forEach((el) => {
  el.textContent = site.timing.standard;
});
document.querySelectorAll("[data-rush-time]").forEach((el) => {
  el.textContent = site.timing.rush;
});
document.querySelector("#year").textContent = new Date().getFullYear();

// Both remote demos and relative, same-site invitation folders are supported.
function projectUrl(value) {
  if (/^(?:\.\/)?invitations\/[a-z\d/_-]+\/?(?:index\.html)?$/i.test(value))
    return `${import.meta.env.BASE_URL}${value.replace(/^\.\//, "")}`;
  return safeWebUrl(value);
}
function assetUrl(value) {
  if (value.startsWith("/images/"))
    return `${import.meta.env.BASE_URL}${value.slice(1)}`;
  return safeWebUrl(value);
}

const projects = document.querySelector("#project-grid");
projects.innerHTML = site.projects
  .map((project, index) => {
    const url = projectUrl(project.url);
    const preview = assetUrl(project.preview);
    const attrs = url
      ? `href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"`
      : `type="button" data-project-id="${escapeHtml(project.id)}"`;
    const tag = url ? "a" : "button";
    return `<article class="project reveal project--${escapeHtml(project.theme)}"><${tag} class="project-stage" ${attrs} aria-label="Открыть приглашение ${escapeHtml(project.title)}"><div class="project-stage__orbit" aria-hidden="true"></div><div class="project-preview">${preview ? `<img src="${escapeHtml(preview)}" alt="Первый экран приглашения ${escapeHtml(project.title)}" width="1265" height="711" loading="lazy" />` : '<span class="preview-placeholder">Место для превью</span>'}</div><span class="project-stage__badge">${String(index + 1).padStart(2, "0")} / ${escapeHtml(project.category)}</span><span class="project-stage__open">${icon("external")}</span></${tag}><div class="project-caption"><div><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.category)}</p></div><${tag} class="project-link" ${attrs} aria-label="Смотреть ${escapeHtml(project.title)}">Смотреть ${icon("external")}</${tag}></div></article>`;
  })
  .join("");

const contactActions = document.querySelector("#contact-actions");
const messengerLabels = {
  telegram: "Telegram",
  whatsapp: "WhatsApp",
  max: "MAX",
  vk: "ВКонтакте",
};
contactActions.innerHTML = Object.entries(site.messengers)
  .filter(([, url]) => safeWebUrl(url))
  .map(
    ([type, url], index) =>
      `<a class="button messenger-button ${index === 0 ? "button--primary" : "button--outline"}" href="${escapeHtml(safeWebUrl(url))}" target="_blank" rel="noopener noreferrer"><span class="messenger-symbol">${icon(type)}</span>${messengerLabels[type]}<span class="messenger-arrow">${icon("external")}</span></a>`,
  )
  .join("");
if (phoneUrl(site.phone)) {
  contactActions.insertAdjacentHTML(
    "afterend",
    `<a class="contact-phone" href="${phoneUrl(site.phone)}">${escapeHtml(site.phone)} ${icon("phone")}</a>`,
  );
}
if (!contactActions.childElementCount && !phoneUrl(site.phone)) {
  contactActions.innerHTML =
    '<p class="setup-note">Контакты будут добавлены перед публикацией.</p>';
}
mountIcons();

// Also keep the accordion exclusive in browsers without native details groups.
const faqItems = [...document.querySelectorAll(".faq-list details")];
faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    faqItems.forEach((other) => {
      if (other !== item && other.open) other.open = false;
    });
  });
});

const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector("#mobile-nav");
const desktopMedia = matchMedia("(min-width: 901px)");
const motionMedia = matchMedia("(prefers-reduced-motion: reduce)");
function setMenu(open, restoreFocus = false) {
  menu.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  document.body.classList.toggle("menu-open", open);
  if (restoreFocus) toggle.focus();
}
toggle.addEventListener("click", () =>
  setMenu(toggle.getAttribute("aria-expanded") !== "true"),
);
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
desktopMedia.addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (menu.hidden) return;
  if (event.key === "Escape") {
    setMenu(false, true);
    return;
  }
  if (event.key !== "Tab") return;
  const last = menu.querySelector("a:last-child");
  if (event.shiftKey && document.activeElement === toggle) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    toggle.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!menu.hidden && !event.target.closest(".header")) setMenu(false);
});

const dialog = document.querySelector("#project-dialog");
let dialogTrigger;
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-project-id]");
  if (!trigger) return;
  const project = site.projects.find(
    (item) => item.id === trigger.dataset.projectId,
  );
  dialogTrigger = trigger;
  document.querySelector("#dialog-title").textContent = project.title;
  dialog.showModal();
});
dialog
  .querySelector(".dialog-close")
  .addEventListener("click", () => dialog.close());
dialog
  .querySelector("#dialog-contact")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close();
  }
});
dialog.addEventListener("close", () => dialogTrigger?.focus());

// Progressive enhancement: content stays visible if JavaScript or observers fail.
if ("IntersectionObserver" in window && !motionMedia.matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px 20px 0px" },
  );
  document.querySelectorAll(".reveal").forEach((el) => {
    el.classList.add("will-reveal");
    observer.observe(el);
  });
  motionMedia.addEventListener("change", () => {
    if (motionMedia.matches)
      document
        .querySelectorAll(".will-reveal")
        .forEach((el) => el.classList.add("is-visible"));
  });
}

let scrollScheduled = false;
function syncScroll() {
  scrollScheduled = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  document.querySelector(".reading-progress").style.transform =
    `scaleX(${clamp(scrollY / Math.max(1, max))})`;
  document
    .querySelector(".header")
    .classList.toggle("header--scrolled", scrollY > 20);
}
addEventListener(
  "scroll",
  () => {
    if (!scrollScheduled) {
      scrollScheduled = true;
      requestAnimationFrame(syncScroll);
    }
  },
  { passive: true },
);
syncScroll();

// Three.js is a separate lazy-loaded bundle; the landing page never waits for it.
async function loadScene() {
  if (
    motionMedia.matches ||
    new URLSearchParams(location.search).get("motion") === "off"
  ) {
    document.documentElement.dataset.motion = "reduced";
    document.querySelector("#hero-visual").dataset.scene = "reduced";
    return;
  }
  try {
    const { createEnvelopeScene } = await import("./scene.js");
    await createEnvelopeScene(
      document.querySelector("#envelope-scene"),
      document.querySelector(".hero"),
    );
  } catch (error) {
    console.warn("3D-сцена недоступна. Используется статичный конверт.", error);
    document.querySelector("#hero-visual").dataset.scene = "fallback";
  }
}
loadScene();
