const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");

menuToggle?.addEventListener("click", () => {
  const open = header.classList.toggle("nav-open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    header.classList.remove("nav-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const category = button.dataset.filter;
    document.querySelectorAll(".gallery figure").forEach((item) => {
      item.classList.toggle("hidden", category !== "all" && item.dataset.category !== category);
    });
  });
});

// Keep the Riyadh clock visible across every page while preserving the homepage's existing markup.
if (!document.querySelector("#floating-clock")) {
  const clock = document.createElement("aside");
  clock.className = "floating-clock";
  clock.id = "floating-clock";
  clock.setAttribute("aria-label", document.documentElement.lang === "en" ? "Current time and date in Riyadh" : "الوقت والتاريخ الحاليان في الرياض");
  clock.innerHTML = `
    <span aria-hidden="true" class="clock-symbol">◷</span>
    <div>
      <time id="clock-time">--:--:--</time>
      <small id="clock-hijri">...</small>
      <small id="clock-gregorian">...</small>
    </div>`;
  document.body.appendChild(clock);
}

const clockTime = document.querySelector("#clock-time");
const clockHijri = document.querySelector("#clock-hijri");
const clockGregorian = document.querySelector("#clock-gregorian");
const riyadhTimeZone = "Asia/Riyadh";
const clockLocale = document.documentElement.lang === "en" ? "en-GB" : "ar-SA";
const timeFormatter = new Intl.DateTimeFormat(clockLocale, {
  timeZone: riyadhTimeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});
const hijriFormatter = new Intl.DateTimeFormat(clockLocale + "-u-ca-islamic-umalqura", {
  timeZone: riyadhTimeZone,
  weekday: "short",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const gregorianFormatter = new Intl.DateTimeFormat(clockLocale, {
  timeZone: riyadhTimeZone,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function updateClock() {
  const now = new Date();
  if (!clockTime) return;
  clockTime.textContent = timeFormatter.format(now);
  clockHijri.textContent = document.documentElement.lang === "en" ? hijriFormatter.format(now) : `${hijriFormatter.format(now)} هـ`;
  clockGregorian.textContent = document.documentElement.lang === "en" ? gregorianFormatter.format(now) : `${gregorianFormatter.format(now)} م`;
}

updateClock();
setInterval(updateClock, 1000);

document.querySelector("#quote-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const isEnglish = document.documentElement.lang === "en";
  const pageTitle = document.title || (isEnglish ? "Website inquiry" : "طلب من الموقع");
  const fields = [...form.querySelectorAll("input, select, textarea")]
    .filter((field) => field.name && field.type !== "submit" && field.type !== "button" && field.value.trim());
  const lines = fields.map((field) => {
    const label = field.closest("label")?.childNodes[0]?.textContent?.trim() || field.name;
    return `${label}: ${field.value.trim()}`;
  });
  const greeting = isEnglish
    ? `Hello, I would like to request a quote.\nPage: ${pageTitle}`
    : `السلام عليكم، أرغب في طلب معاينة وعرض سعر.\nالصفحة: ${pageTitle}`;
  const message = [greeting, ...lines].join("\n");
  const waAnchor = [...document.querySelectorAll('a[href*="wa.me/"], a[href*="api.whatsapp.com/send"]')]
    .find((link) => /wa\.me\/\d+|phone=\d+/.test(link.href));
  const numberMatch = waAnchor?.href.match(/wa\.me\/(\d+)|phone=(\d+)/);
  const whatsappNumber = numberMatch ? (numberMatch[1] || numberMatch[2]) : "966568295851";
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  const status = form.querySelector(".form-status") || (() => {
    const node = document.createElement("p");
    node.className = "form-status";
    node.setAttribute("role", "status");
    form.appendChild(node);
    return node;
  })();
  status.textContent = isEnglish
    ? "WhatsApp is ready with your details. Please press Send in WhatsApp to complete your request."
    : "جهزنا طلبك في واتساب. اضغط إرسال داخل واتساب لإتمام إرسال الطلب.";
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

// Start fetching a service page as soon as the visitor shows intent to open it.
// This keeps the normal navigation intact while reducing the wait after a tap.
const connection = navigator.connection;
const canPrefetch = !connection?.saveData && connection?.effectiveType !== "2g" && connection?.effectiveType !== "slow-2g";
const prefetchedPages = new Set();

function prefetchPage(url) {
  if (!canPrefetch || prefetchedPages.has(url) || url.startsWith("#")) return;
  prefetchedPages.add(url);
  const hint = document.createElement("link");
  hint.rel = "prefetch";
  hint.href = url;
  document.head.appendChild(hint);
}

document.querySelectorAll('a[href]:not([href^="http"]):not([href^="#"]):not([href^="tel:"]):not([href^="mailto:"])').forEach((link) => {
  const href = link.getAttribute("href");
  if (!href || href.startsWith("http") || href.includes("assets/") || href.includes("?")) return;
  link.addEventListener("pointerenter", () => prefetchPage(href), { once: true });
  link.addEventListener("touchstart", () => prefetchPage(href), { once: true, passive: true });
});

// Persistent call + WhatsApp actions on every page.
const isEnglish = document.documentElement.lang === "en";
if (!document.querySelector(".floating-actions")) {
  const dock = document.createElement("div");
  dock.className = "floating-actions";
  dock.setAttribute("role", "group");
  dock.setAttribute("aria-label", isEnglish ? "Quick contact" : "التواصل السريع");

  const whatsapp = document.createElement("a");
  whatsapp.className = "floating-whatsapp";
  const waText = isEnglish
    ? "Hello, I would like to request a site visit and a quote."
    : "السلام عليكم، أرغب في طلب معاينة وعرض سعر.";
  whatsapp.href = "https://wa.me/966568295851?text=" + encodeURIComponent(waText);
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener noreferrer";
  whatsapp.setAttribute("aria-label", isEnglish ? "Chat with us on WhatsApp" : "تواصل معنا عبر واتساب");
  whatsapp.title = isEnglish ? "Chat with us on WhatsApp" : "تواصل معنا عبر واتساب";
  whatsapp.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.1L3 20l1.2-4.8A8.2 8.2 0 1 1 20.2 11.7Z"/><path d="M8.3 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.3.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7.5.8 1.2 1.5 2 2 .3.2.5.2.7 0l.7-.8c.2-.2.4-.3.7-.2l1.5.7c.3.1.4.3.4.5 0 .4-.2 1-.6 1.3-.4.4-1 .6-1.6.5-1-.1-2.4-.8-3.7-2-1.4-1.3-2.2-2.8-2.3-3.8-.1-.7.1-1.3.5-1.8Z"/></svg><span class="wa-label">' + (isEnglish ? "Chat on WhatsApp" : "تواصل واتساب") + '</span>';

  const phone = document.createElement("a");
  phone.className = "floating-call";
  phone.href = "tel:+966555415822";
  phone.setAttribute("aria-label", isEnglish ? "Call us 0555415822" : "اتصل بنا 0555415822");
  phone.title = isEnglish ? "Call us 0555415822" : "اتصل بنا 0555415822";
  phone.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7.2 3.8h2.2l1.2 4.1-1.8 1.5a15.2 15.2 0 0 0 5.8 5.8l1.5-1.8 4.1 1.2v2.2c0 1.2-1 2.2-2.2 2.2A15.9 15.9 0 0 1 5 6c0-1.2 1-2.2 2.2-2.2Z"/></svg><span class="wa-label">' + (isEnglish ? "Call us" : "اتصل بنا") + '</span>';

  dock.append(phone, whatsapp);
  document.body.appendChild(dock);
}

// Add crawlable contextual breadcrumbs and a Service entity to service pages.
const pageData = {
  "security-fence": ["تركيب السياج الأمني", "خدمة تركيب سياج أمني وشبوك للمصانع والمنشآت"],
  "agricultural-fences": ["تركيب الشبوك الزراعية", "خدمة تسوير المزارع والاستراحات بالشبوك"],
  "chain-link-fences": ["تركيب الشبوك المجلفنة", "خدمة تركيب شبك مجلفن وملحوم للمواقع"],
  "hangars": ["تركيب الهناجر الحديدية", "خدمة تركيب هناجر حديد وساندوتش بانل"],
  "poultry-sheds": ["تركيب هناجر الدواجن", "خدمة بناء وتجهيز هناجر وعنابر الدواجن"],
  "warehouses-facilities": ["تركيب المستودعات والمنشآت", "خدمة تركيب المستودعات والهناجر للمنشآت"],
  "riyadh": ["خدمات السياج والهناجر في الرياض", "خدمات تركيب السياج والشبوك والهناجر في الرياض"],
};
const currentPage = location.pathname.split("/").filter(Boolean).pop() || "index";
if (pageData[currentPage] && !document.querySelector('script[data-seo-schema="service"]')) {
  const [name, description] = pageData[currentPage];
  const schema = document.createElement("script");
  schema.type = "application/ld+json";
  schema.dataset.seoSchema = "service";
  schema.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: new URL(currentPage, document.baseURI).href,
    provider: { "@type": "LocalBusiness", name: "مؤسسة قمم الحماية للمقاولات", telephone: "+966555415822", url: "https://saudi-fences-hangars.com/" },
    areaServed: { "@type": "Country", name: "المملكة العربية السعودية" },
    serviceType: name
  });
  document.head.appendChild(schema);
  const crumb = document.createElement("script");
  crumb.type = "application/ld+json";
  crumb.dataset.seoSchema = "breadcrumb";
  crumb.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: "https://saudi-fences-hangars.com/" },
      { "@type": "ListItem", position: 2, name, item: new URL(currentPage, document.baseURI).href }
    ]
  });
  document.head.appendChild(crumb);
}

// Click-to-enlarge gallery with keyboard and touch-friendly navigation.
const galleryImages = [...document.querySelectorAll(".gallery img, .kw-works img")];
if (galleryImages.length) {
  const lightbox = document.createElement("div");
  lightbox.className = "image-lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", isEnglish ? "Project photo viewer" : "عرض صورة من أعمال قمم الحماية");
  lightbox.innerHTML = `
    <button class="lightbox-close" type="button" aria-label="${isEnglish ? 'Close' : 'إغلاق الصورة'}">×</button>
    <button class="lightbox-prev" type="button" aria-label="${isEnglish ? 'Previous' : 'الصورة السابقة'}">‹</button>
    <figure>
      <img alt="" />
      <figcaption></figcaption>
    </figure>
    <button class="lightbox-next" type="button" aria-label="${isEnglish ? 'Next' : 'الصورة التالية'}">›</button>
  `;
  document.body.appendChild(lightbox);
  const viewer = lightbox.querySelector("img");
  const caption = lightbox.querySelector("figcaption");
  let activeImage = 0;

  const showImage = (index) => {
    activeImage = (index + galleryImages.length) % galleryImages.length;
    const source = galleryImages[activeImage];
    viewer.src = source.currentSrc || source.src;
    viewer.alt = source.alt;
    caption.textContent = source.alt;
  };
  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
  };
  const openLightbox = (index) => {
    showImage(index);
    lightbox.classList.add("is-open");
    document.body.classList.add("lightbox-open");
    lightbox.querySelector(".lightbox-close").focus();
  };

  galleryImages.forEach((image, index) => {
    image.setAttribute("tabindex", "0");
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", `تكبير الصورة: ${image.alt}`);
    image.addEventListener("click", () => openLightbox(index));
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(index);
      }
    });
  });
  lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
  lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showImage(activeImage - 1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => showImage(activeImage + 1));
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showImage(activeImage - 1);
    if (event.key === "ArrowRight") showImage(activeImage + 1);
  });
}

// Remember the visitor's language choice (no automatic redirect, so crawlers see both versions).
document.querySelectorAll(".lang-switch").forEach((link) => {
  link.addEventListener("click", () => {
    try { localStorage.setItem("qimam-lang", link.getAttribute("hreflang") || ""); } catch (e) { /* storage unavailable */ }
  });
});


// QIMAM SMOOTH JS: scroll progress bar + reveal on scroll
(() => {
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  const bar = document.createElement("div");
  bar.className = "qm-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0) + ")";
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  if (!("IntersectionObserver" in window)) return;
  const sel = "main > section:not(.hero):not(.sfc-hero):not(.sd-top):not(.article-hero), .service-card, .qimam-card, .sfc-type, .sfc-step, .sfc-card, .sd-card, .kw-gal figure, .kw-works figure, .proof-card, .process-item, .qm-review, .kw-rel a";
  const items = [...document.querySelectorAll(sel)];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold: 0.06, rootMargin: "0px 0px -5% 0px" });
  items.forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight * 0.92) return; // already visible: leave untouched
    const idx = [...(el.parentElement ? el.parentElement.children : [])].indexOf(el);
    el.style.transitionDelay = Math.min(Math.max(idx, 0), 5) * 60 + "ms";
    el.classList.add("reveal");
    io.observe(el);
  });
  // safety: never leave anything hidden
  setTimeout(() => document.querySelectorAll(".reveal:not(.is-in)").forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-in"); }), 3000);
})();

// QIMAM REVIEWS: renders real customer reviews + AggregateRating schema only when real data exists
(() => {
  const list = (window.QIMAM_REVIEWS || []).filter((r) => r && r.name && r.text && r.rating >= 1 && r.rating <= 5);
  if (!list.length) return;
  const en = document.documentElement.lang === "en";
  const avg = Math.round((list.reduce((a, r) => a + Number(r.rating), 0) / list.length) * 10) / 10;
  const stars = (n) => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
  const sec = document.createElement("section");
  sec.className = "qm-reviews section-shell";
  sec.setAttribute("aria-label", en ? "Customer reviews" : "تقييمات العملاء");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  sec.innerHTML = '<h2>' + (en ? "Customer reviews" : "تقييمات العملاء") + '</h2>' +
    '<div class="qm-rating-line"><span class="qm-stars" aria-hidden="true">' + stars(avg) + '</span><b>' + avg + '</b><span>' +
    (en ? "from " + list.length + " reviews" : "من " + list.length + " تقييم") + '</span></div>' +
    '<div class="qm-review-grid">' + list.slice(0, 6).map((r) =>
      '<article class="qm-review"><span class="qm-stars" aria-label="' + r.rating + '/5">' + stars(r.rating) + '</span><p>' + esc(r.text) + '</p><small>' + esc(r.name) + (r.city ? " — " + esc(r.city) : "") + '</small></article>').join("") + '</div>';
  const footer = document.querySelector("footer.site-footer");
  (footer ? footer.parentNode : document.body).insertBefore(sec, footer || null);
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "LocalBusiness",
    "@id": "https://saudi-fences-hangars.com/#business",
    name: "مؤسسة قمم الحماية للمقاولات", url: "https://saudi-fences-hangars.com/", telephone: "+966555415822",
    image: "https://saudi-fences-hangars.com/assets/qimam-security-fence-foundation-01.webp",
    address: { "@type": "PostalAddress", addressLocality: "الرياض", addressCountry: "SA" },
    aggregateRating: { "@type": "AggregateRating", ratingValue: avg, reviewCount: list.length, bestRating: 5, worstRating: 1 },
    review: list.slice(0, 10).map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.name }, reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 }, reviewBody: r.text, datePublished: r.date || undefined }))
  });
  document.head.appendChild(ld);
})();
