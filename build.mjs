import { mkdirSync, readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';

const siteUrl = 'https://s2030vip-hub.github.io/s2030/';
const brand = 'خدمتي الرقمية';
const whatsappNumber = '966502945852';
const services = JSON.parse(readFileSync(new URL('./services.json', import.meta.url), 'utf8'));
const output = new URL('./', import.meta.url);
const serviceDirectory = new URL('services/', output);

const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const serviceRoute = (service) => `services/${service.slug}.html`;
const icon = (name) => `<svg aria-hidden="true"><use href="#${name}"></use></svg>`;
const whatsapp = (message) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
const generalInquiry = whatsapp('مرحبًا، لدي استفسار عن الخدمات الإلكترونية.');
const serviceInquiry = (name) => whatsapp(`مرحبًا، أود طلب خدمة ${name}.\n\nتفاصيل الطلب: `);
const brandLabel = `<span class="brand-mark">${icon('brand-icon')}</span><span>خدمتي <strong>الرقمية</strong></span>`;

const symbols = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="symbols">
    <symbol id="wa" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a9.8 9.8 0 0 0-8.5 14.7L2 22l5.4-1.4A9.8 9.8 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3.2.8.8-3.1-.2-.4a8.1 8.1 0 1 1 7 4Zm4.5-6.1c-.3-.2-1.5-.8-1.8-.9-.2-.1-.4-.1-.6.2l-.8.9c-.1.2-.3.2-.6.1a6.5 6.5 0 0 1-3.1-2.7c-.2-.3 0-.4.1-.5l.4-.5.3-.4c.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.3s1 2.5 1.1 2.7c.1.2 1.9 3 4.7 4.1 2.7 1.1 2.7.7 3.2.7.5-.1 1.5-.7 1.7-1.3.2-.6.2-1.1.1-1.2l-.6-.4Z"/></symbol>
    <symbol id="brand-icon" viewBox="0 0 24 24"><path d="M4 5h16v11H4zM8 20h8M12 16v4m-3-9 2 2 4-4"/></symbol>
    <symbol id="file" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/></symbol>
    <symbol id="form" viewBox="0 0 24 24"><path d="M9 5H5v16h14V5h-4M9 3h6v4H9zm0 9h6m-6 4h6"/></symbol>
    <symbol id="calendar" viewBox="0 0 24 24"><path d="M4 6h16v15H4zM8 3v6m8-6v6M4 11h16m-10 5 1.5 1.5L15 14"/></symbol>
    <symbol id="table" viewBox="0 0 24 24"><path d="M3 5h18v14H3zM3 10h18M3 14h18M9 5v14m6-14v14"/></symbol>
    <symbol id="translation" viewBox="0 0 24 24"><path d="M3 6h12M9 3v3m3 0c-.6 4-3.5 7.5-8 9m2-6c1.3 2.5 3.3 4.2 6 5m1 7 4-10 4 10m-6.5-3h5"/></symbol>
    <symbol id="education" viewBox="0 0 24 24"><path d="m2 9 10-5 10 5-10 5zm4 2v6c4 3 8 3 12 0v-6m4-2v7"/></symbol>
    <symbol id="check" viewBox="0 0 24 24"><path d="m6 12 4 4 8-8"/></symbol>
  </svg>`;

function layout({ title, description, route = '', home = '', content }) {
  const canonical = new URL(route, siteUrl).href;
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${canonical}">
  <meta name="theme-color" content="#102925">
  <link rel="stylesheet" href="${home}style.css">
</head>
<body>
  ${symbols}
  <header class="site-header" id="top">
    <div class="wrap header-inner">
      <a class="brand" href="${home || '#top'}">${brandLabel}</a>
      <nav aria-label="التنقل الرئيسي">
        <a href="${home}#services">الخدمات</a>
        <a href="${home}#how">طريقة الطلب</a>
        <a class="header-contact" data-whatsapp href="${generalInquiry}">${icon('wa')} تواصل معنا</a>
      </nav>
    </div>
  </header>
  <main>
    ${content}
  </main>
  <footer class="wrap footer">
    <a class="brand" href="${home || '#top'}">${brandLabel}</a>
    <span>الخدمات الإلكترونية عبر واتساب</span>
  </footer>
</body>
</html>
`;
}

function serviceCard(service) {
  const name = escapeHtml(service.name);
  return `<article class="card">
          <span class="card-icon">${icon(service.icon)}</span>
          <h3><a class="service-link" href="${serviceRoute(service)}">${name}</a></h3>
          <p>${escapeHtml(service.summary)}</p>
          <a class="button card-button" href="${serviceInquiry(service.name)}" data-whatsapp aria-label="اطلب ${name} عبر واتساب">${icon('wa')} اطلب عبر واتساب</a>
        </article>`;
}

const home = layout({
  title: `${brand} | خدمات إلكترونية وطلبات عبر واتساب`,
  description: `تصفّح ${services.length} خدمات إلكترونية، منها تعبئة النماذج، وإعداد مستندات Word وجداول Excel، وتعديل ملفات PDF وحجز المواعيد. اختر خدمتك وأرسل طلبك عبر واتساب.`,
  content: `<section class="hero">
      <div class="wrap hero-inner">
        <div class="hero-copy">
          <p class="eyebrow"><span></span> ${brand}</p>
          <h1>خدماتك الإلكترونية<br><em>عبر واتساب.</em></h1>
          <p>اختر الخدمة التي تحتاجها، ثم افتح محادثة واتساب برسالة جاهزة يمكنك تعديلها قبل الإرسال.</p>
          <a class="button primary" href="#services">تصفّح الخدمات</a>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
          <div class="mock-window">
            <div class="mock-bar"><i></i><i></i><i></i></div>
            <div class="mock-content">
              <span class="mock-icon">${icon('file')}</span>
              <div><strong>طلب خدمة إلكترونية</strong><small>جهّز طلبك وابدأ المحادثة</small></div>
            </div>
            <div class="mock-send">${icon('wa')} إرسال عبر واتساب</div>
          </div>
          <span class="art-check">${icon('check')}</span>
        </div>
      </div>
    </section>
    <section class="wrap services" id="services" aria-labelledby="services-title">
      <h2 id="services-title">الخدمات الإلكترونية</h2>
      <p class="section-copy">اضغط اسم الخدمة لقراءة تفاصيلها، أو اطلبها مباشرة عبر واتساب.</p>
      <div class="card-grid" id="service-list">
        ${services.map(serviceCard).join('\n        ')}
      </div>
    </section>
    <section class="steps-section" id="how">
      <div class="wrap">
        <h2>طريقة الطلب</h2>
        <ol class="steps">
          <li><strong>اختر الخدمة</strong><p>اضغط «اطلب عبر واتساب» أسفل الخدمة المطلوبة.</p></li>
          <li><strong>أضف التفاصيل</strong><p>اكتب ما تحتاجه في الرسالة الجاهزة داخل واتساب.</p></li>
          <li><strong>أرسل الطلب</strong><p>أرسل الرسالة من واتساب لمتابعة التفاصيل في المحادثة.</p></li>
        </ol>
      </div>
    </section>
    <section class="wrap contact" id="contact">
      <div class="contact-panel">
        <div><h2>تحتاج خدمة أخرى؟</h2><p>أرسل لنا استفسارك عبر واتساب.</p></div>
        <a class="button primary" href="${generalInquiry}" data-whatsapp>${icon('wa')} تواصل عبر واتساب</a>
      </div>
    </section>`
});

function servicePage(service) {
  const name = escapeHtml(service.name);
  return layout({
    title: `${service.name} | ${brand}`,
    description: service.summary,
    route: serviceRoute(service),
    home: '../',
    content: `<section class="hero">
      <div class="wrap service-intro">
        <p class="eyebrow"><span></span> <a href="../#services">جميع الخدمات الإلكترونية</a></p>
        <h1>${name}</h1>
        <p>${escapeHtml(service.summary)}</p>
        <a class="button primary" href="${serviceInquiry(service.name)}" data-whatsapp aria-label="اطلب ${name} عبر واتساب">${icon('wa')} اطلب عبر واتساب</a>
      </div>
    </section>
    <section class="wrap services service-detail" aria-labelledby="request-details">
      <h2 id="request-details">ما الذي تذكره في طلبك؟</h2>
      <p class="section-copy">${escapeHtml(service.detail)}</p>
    </section>`
  });
}

mkdirSync(serviceDirectory, { recursive: true });
const expectedFiles = new Set(services.map(service => service.slug + '.html'));
for (const entry of readdirSync(serviceDirectory, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.html') && !expectedFiles.has(entry.name)) {
    unlinkSync(new URL(entry.name, serviceDirectory));
  }
}

const write = (path, content) => writeFileSync(new URL(path, output), content, 'utf8');
write('index.html', home);
for (const service of services) write(serviceRoute(service), servicePage(service));
const urls = ['', ...services.map(serviceRoute)].map((route) => new URL(route, siteUrl).href);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`);
