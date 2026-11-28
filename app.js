const { whatsappNumber, services } = window.siteConfig;
const template = document.querySelector("#service-card");
const list = document.querySelector("#service-list");
const contactStatus = document.querySelector("#contact-status");
const canContact = /^[1-9]\d{6,14}$/.test(whatsappNumber);

function connectWhatsApp(link, message) {
  if (canContact) {
    const destination = new URL("https://wa.me/");
    destination.pathname = whatsappNumber;
    destination.search = "text=" + encodeURIComponent(message);
    link.href = destination.href;
    return;
  }

  link.href = "#contact-status";
  link.addEventListener("click", (event) => {
    event.preventDefault();
    contactStatus.hidden = false;
    contactStatus.focus();
  });
}

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  connectWhatsApp(link, "مرحبًا، لدي استفسار عن الخدمات الإلكترونية.");
});

services.forEach(({ icon, name, description }) => {
  const card = template.content.cloneNode(true);
  card.querySelector("use").setAttribute("href", "#" + icon);
  card.querySelector("h3").textContent = name;
  card.querySelector("p").textContent = description;
  const link = card.querySelector("[data-whatsapp]");
  link.setAttribute("aria-label", "اطلب " + name + " عبر واتساب");
  connectWhatsApp(link, "مرحبًا، أود طلب خدمة " + name + ".\n\nتفاصيل الطلب: ");
  list.append(card);
});
