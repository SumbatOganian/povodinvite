const paths = {
  envelope:
    '<rect x="2" y="4" width="20" height="16"/><path d="m2 4 10 9L22 4M2 20l7-7m13 7-7-7"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  external: '<path d="M6 18 18 6M6 6h12v12"/>',
  down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
  up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="17" rx="3"/><path d="M7 2v6m10-6v6M3 11h18M8 15h2m4 0h2m-8 4h2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  program:
    '<path d="M10 5h11M10 12h11M10 19h11"/><circle cx="3" cy="5" r="1"/><circle cx="3" cy="12" r="1"/><circle cx="3" cy="19" r="1"/>',
  rings: '<circle cx="8" cy="12" r="7"/><circle cx="16" cy="12" r="7"/>',
  chat: '<path d="M21 14a4 4 0 0 1-4 4H9l-6 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"/><path d="M7 10h.01M12 10h.01M17 10h.01"/>',
  document:
    '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 7h6m-6 5h6m-6 5h3"/>',
  pen: '<path d="m15 3 6 6-12 12H3v-6Zm-3 3 6 6"/>',
  send: '<path d="m22 2-7 20-5-8-8-5 20-7ZM10 14 22 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  music:
    '<path d="M9 18V5l12-3v14M9 8l12-3"/><ellipse cx="5.5" cy="18" rx="3.5" ry="3"/><ellipse cx="17.5" cy="16" rx="3.5" ry="3"/>',
  phone:
    '<path d="M21 16v4a2 2 0 0 1-2 2C9 21 3 15 2 5a2 2 0 0 1 2-2h4l2 5-3 2a16 16 0 0 0 7 7l2-3Z"/>',
  telegram: '<path d="m22 3-4 18-6-5-3 3v-5L22 3ZM9 14 2 11 22 3M9 14l3 2"/>',
  whatsapp:
    '<path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5Z"/><path d="m8 7 2 3-1.4 1.3a8 8 0 0 0 4 4L14 14l3 2c-1.7 3.5-8.4-1-9.5-4.2C6.8 10 6.7 8.2 8 7Z"/>',
  max: '<path d="M21 11.5a9 9 0 0 1-9 9H3v-9a9 9 0 0 1 18 0Z"/><path d="M7 15V9l5 5 5-5v6"/>',
};
export function icon(name) {
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.arrow}</svg>`;
}
export function mountIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = icon(el.dataset.icon);
  });
}
