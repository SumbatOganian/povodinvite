export const clamp = (value, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value));
export const smoothstep = (min, max, value) => {
  const x = clamp((value - min) / (max - min));
  return x * x * (3 - 2 * x);
};
export const sceneProgress = (top, height, viewport) =>
  clamp(-top / Math.max(1, height - viewport));
export const money = (value) =>
  `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;
export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
export function safeWebUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
export function phoneUrl(value) {
  const cleaned = String(value).replace(/[^+\d]/g, "");
  return /^\+?\d{10,15}$/.test(cleaned) ? `tel:${cleaned}` : "";
}
