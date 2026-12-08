/**
 * Все изменяемые данные витрины. Пустые контакты и ссылки намеренно не выдуманы.
 * Цены сверены с easytoinvite.ru 15.09.2026; сроки 3–5 дней — по решению автора.
 * Для preview можно использовать локальный файл /images/your-preview.webp.
 */
export const site = {
  name: "По поводу",
  author: "",
  phone: "+7 918 004-30-30",
  messengers: {
    telegram: "https://t.me/Howard_Roar",
    whatsapp: "https://wa.me/79180043030",
    vk: "", // Полная ссылка https://vk.com/your_page
    max: "https://max.ru/u/f9LHodD0cOIgAzjxDeQj6a3MsU2dZ8Do_CAA1OLK5tHQ_9aBwU_-6h7QvGQ",
  },
  prices: {
    wedding: 5000,
    birthday: 3000,
    music: 500,
    rush: 1500,
    personal: 150,
    extension: 200,
  },
  timing: { standard: "3–5 дней", rush: "1–2 дня", activeAfterEvent: 30 },
  projects: [
    {
      id: "wedding",
      title: "Алик и Катрина",
      category: "Свадебное приглашение",
      theme: "pearl",
      url: "https://alik-katrina.vercel.app/",
      preview: "/images/alik-katrina.webp",
    },
    {
      id: "gatsby",
      title: "В стиле Гэтсби",
      category: "День рождения",
      theme: "gatsby",
      url: "https://birthday-invitation-bp9i.vercel.app/",
      preview: "/images/gatsby.webp",
    },
  ],
};
