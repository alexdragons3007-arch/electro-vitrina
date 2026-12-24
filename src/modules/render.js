const svg = {
  arrow:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10 5l5 5-5 5" /></svg>',
  check:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg>',
  menu:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>',
};

const benefitIcons = [
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M5 8h14M5 16h14"/><circle cx="12" cy="8" r="2"/><circle cx="12" cy="16" r="2"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5m0 14h16M7 15l4-4 3 2 5-6"/><path d="M16 7h3v3"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V8l8-4 8 4v12zM9 20v-6h6v6M8 9h.01M16 9h.01"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 3-9 11h7l-2 7 9-11h-7z"/></svg>',
];

function element(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function append(parent, tag, className = "", text = "") {
  const node = element(tag, className, text);
  parent.append(node);
  return node;
}

function setSvg(node, markup) {
  node.innerHTML = markup;
}

function safeWebUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value, window.location.href);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function channelUrl(config, channel, message = config.contacts.orderMessage) {
  const contacts = config.contacts;
  const encodedMessage = encodeURIComponent(message || "");
  if (channel === "telegram") {
    const raw = (contacts.telegram || "").trim();
    if (!raw) return "";
    const handle = raw.replace(/^@/, "");
    const url = /^https?:\/\//i.test(raw)
      ? safeWebUrl(raw)
      : safeWebUrl(`https://t.me/${encodeURIComponent(handle)}`);
    if (!url) return "";
    const target = new URL(url);
    if (encodedMessage) target.searchParams.set("text", message);
    return target.href;
  }
  if (channel === "vk") return safeWebUrl(contacts.vk);
  if (channel === "max") return safeWebUrl(contacts.max);
  if (channel === "phone") {
    const phone = (contacts.phone || "").replace(/[^\d+]/g, "");
    return /^\+?\d{5,}$/.test(phone) ? `tel:${phone}` : "";
  }
  if (channel === "email") {
    const email = (contacts.email || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "";
    return `mailto:${email}?subject=${encodeURIComponent(
      contacts.emailSubject || "",
    )}&body=${encodedMessage}`;
  }
  return "";
}

function makeLink(label, href, className, external = true) {
  const link = element("a", className, label);
  link.href = href;
  if (external && !href.startsWith("tel:") && !href.startsWith("mailto:")) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function addSectionHeading(section, data) {
  const heading = append(section, "div", "section-heading");
  append(heading, "p", "eyebrow", data.index);
  append(heading, "h2", "section-title", data.heading);
  append(heading, "p", "section-lead", data.subtitle);
}

function renderHeader(config) {
  const root = document.querySelector("#header-content");
  const row = append(root, "div", "header-row");
  const brand = append(row, "a", "brand-lockup");
  brand.href = "#hero";
  brand.setAttribute("aria-label", config.brand.name);
  append(brand, "span", "brand-name", config.brand.name);
  append(brand, "span", "brand-tag", config.brand.systemLabel);

  const nav = append(row, "nav", "main-nav");
  nav.setAttribute("aria-label", config.ui.mainNavigationLabel);
  const navList = append(nav, "ul", "nav-list");
  for (const item of config.navigation.items) {
    const li = append(navList, "li");
    const link = append(li, "a", "nav-link", item.label);
    link.href = item.href;
  }

  const actions = append(row, "div", "header-actions");
  const cta = append(actions, "a", "button button-primary header-cta", config.navigation.ctaLabel);
  cta.href = "#catalog";

  const menuButton = append(actions, "button", "menu-toggle");
  menuButton.type = "button";
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-controls", "mobile-navigation");
  menuButton.setAttribute("aria-label", config.ui.menuOpen);
  setSvg(menuButton, svg.menu);

  const mobileNav = append(root, "nav", "mobile-nav");
  mobileNav.id = "mobile-navigation";
  mobileNav.setAttribute("aria-label", config.ui.mobileNavigationLabel);
  mobileNav.hidden = true;
  for (const item of config.navigation.items) {
    const link = append(mobileNav, "a", "mobile-nav-link", item.label);
    link.href = item.href;
  }

  document.querySelector(".skip-link").textContent = config.ui.skipLink;
}

function renderHero(config) {
  const root = document.querySelector("#hero");
  const container = append(root, "div", "container-shell hero-grid");
  const copy = append(container, "div", "hero-copy");
  append(copy, "p", "eyebrow hero-badge", config.hero.badge);
  append(copy, "h1", "hero-title", config.hero.title);
  append(copy, "p", "hero-lead", config.hero.subtitle);

  const actions = append(copy, "div", "hero-actions");
  const primary = append(actions, "a", "button button-primary", config.hero.primaryCta);
  primary.href = "#catalog";
  const telegram = channelUrl(config, "telegram");
  if (telegram) actions.append(makeLink(config.hero.telegramCta, telegram, "button button-secondary"));
  append(copy, "p", "hero-proof", config.hero.proof);

  const panel = append(container, "div", "hero-panel");
  const panelHeader = append(panel, "div", "hero-panel-header");
  append(panelHeader, "p", "eyebrow", config.hero.previewCode);
  append(panelHeader, "h2", "hero-panel-title", config.hero.previewTitle);
  const list = append(panel, "div", "hero-product-list");
  config.products.forEach((product, index) => {
    const row = append(list, "div", "hero-product-row");
    append(row, "span", "mono-index", `${String(index + 1).padStart(2, "0")} //`);
    append(row, "span", "hero-product-name", product.title);
    const status = (product.status || "").trim();
    if (status) row.append(createStatus(status));
  });
  append(panel, "div", "hero-panel-foot", config.brand.shortName);
}

function createStatus(status) {
  const badge = element("span", "status-badge", status);
  const normalized = status.toLocaleLowerCase("ru-RU");
  if (normalized === "в наличии") badge.classList.add("status-ok");
  else if (normalized === "скоро") badge.classList.add("status-warn");
  else if (normalized === "под заказ") badge.classList.add("status-order");
  else badge.classList.add("status-neutral");
  return badge;
}

function createPreviewArt(product) {
  const art = element("div", "preview-art");
  if (product.id === "electrician-landing") {
    art.innerHTML =
      '<svg viewBox="0 0 420 190"><rect class="scene-frame" x="16" y="14" width="388" height="162" rx="12"/><path class="scene-line" d="M34 43h352"/><circle class="scene-dot" cx="48" cy="29" r="3"/><circle class="scene-dot" cx="60" cy="29" r="3"/><circle class="scene-dot" cx="72" cy="29" r="3"/><text class="scene-title" x="38" y="69">Услуги электрика</text><text class="scene-caption" x="38" y="88">Монтаж · ремонт · диагностика</text><rect class="scene-row" x="36" y="103" width="348" height="22" rx="5"/><path class="scene-line" d="M48 114h164M337 114h32"/><rect class="scene-row scene-row-active" x="36" y="132" width="348" height="22" rx="5"/><path class="scene-line" d="M48 143h132M337 143h32"/><circle class="scene-amber-dot" cx="320" cy="114" r="4"/><circle class="scene-amber-dot" cx="320" cy="143" r="4"/></svg>';
  } else if (product.id === "panel-configurator") {
    art.innerHTML =
      '<svg viewBox="0 0 420 190"><rect class="scene-frame" x="16" y="14" width="388" height="162" rx="12"/><text class="scene-title" x="34" y="42">Сборка щита</text><text class="scene-caption" x="280" y="42">Ввод · защита · линии</text><rect class="panel-board" x="34" y="55" width="352" height="98" rx="8"/><path class="scene-line" d="M52 73h316M52 137h316"/><path class="scene-wire" d="M62 88h286"/><path class="scene-wire scene-wire-pulse" d="M62 88h286"/><g class="panel-module"><rect x="58" y="75" width="42" height="48" rx="4"/><path d="m79 84-8 15h8l-3 10 11-16h-8z"/></g><g class="panel-module panel-module-delay"><rect x="110" y="75" width="42" height="48" rx="4"/><path d="M121 98h20M131 87v22"/></g><g class="panel-module panel-module-delay-2"><rect x="162" y="75" width="42" height="48" rx="4"/><path d="M173 88h20v20h-20z"/></g><g class="panel-module"><rect x="214" y="75" width="42" height="48" rx="4"/><path d="M225 99h20M235 89v20"/></g><g class="panel-module panel-module-delay"><rect x="266" y="75" width="42" height="48" rx="4"/><path d="m287 84-8 15h8l-3 10 11-16h-8z"/></g><g class="panel-module panel-module-delay-2"><rect x="318" y="75" width="42" height="48" rx="4"/><path d="M329 88h20v20h-20z"/></g><text class="scene-caption" x="52" y="168">6 модулей выбрано</text><text class="scene-caption scene-total" x="284" y="168">Смета рассчитана</text></svg>';
  } else {
    art.innerHTML =
      '<svg viewBox="0 0 420 190"><path class="process-wire" d="M98 95h90m44 0h90"/><path class="process-wire process-wire-pulse" d="M98 95h90m44 0h90"/><g class="process-node"><rect x="24" y="60" width="74" height="70" rx="12"/><path d="M45 84h32M45 96h23M45 108h28"/></g><g class="process-node process-node-center"><rect x="188" y="60" width="44" height="70" rx="12"/><path d="m208 77-8 16h9l-3 18 14-22h-10z"/></g><g class="process-node process-node-result"><rect x="322" y="60" width="74" height="70" rx="12"/><path d="m343 96 10 10 22-24"/></g><text class="scene-caption" x="32" y="151">Задача</text><text class="scene-caption" x="170" y="151">Сборка</text><text class="scene-caption" x="326" y="151">Результат</text></svg>';
  }
  const illustration = art.querySelector("svg");
  illustration.setAttribute("role", "img");
  illustration.setAttribute("aria-label", product.previewLabel);
  return art;
}

function previewImageUrl(value) {
  const source = (value || "").trim();
  const path = source.startsWith("public/")
    ? source.slice("public/".length)
    : source.replace(/^\.\//, "");
  const segments = path.split("/");
  if (
    !path.startsWith("media/") ||
    segments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    return "";
  }
  return `./${segments.map(encodeURIComponent).join("/")}`;
}

function createPreview(product) {
  const preview = element("div", `product-preview preview-${product.id}`);
  const label = element("span", "preview-corner", window.SITE_CONFIG.ui.previewCorner);
  preview.append(label);
  const imageUrl = previewImageUrl(product.previewImage);
  if (imageUrl) {
    const image = element("img", "preview-image");
    image.src = imageUrl;
    image.alt = product.previewLabel || "";
    image.addEventListener(
      "error",
      () => image.replaceWith(createPreviewArt(product)),
      { once: true },
    );
    preview.append(image);
  } else {
    preview.append(createPreviewArt(product));
  }
  return preview;
}

function renderCatalog(config) {
  const section = document.querySelector("#catalog");
  const container = append(section, "div", "container-shell");
  addSectionHeading(container, config.sections.catalog);
  const grid = append(container, "div", "catalog-grid");

  config.products.forEach((product, index) => {
    const card = append(grid, "article", "product-card");
    card.dataset.product = product.id;
    const preview = createPreview(product);
    const status = (product.status || "").trim();
    if (status) preview.append(createStatus(status));
    card.append(preview);

    const content = append(card, "div", "product-content");
    append(content, "p", "eyebrow", `${String(index + 1).padStart(2, "0")} //`);
    append(content, "h3", "product-title", product.title);
    append(content, "p", "product-description", product.description);
    append(content, "p", "product-benefit", product.benefit);

    const features = append(content, "ul", "feature-list");
    for (const feature of product.features || []) {
      const item = append(features, "li", "feature-item");
      const check = append(item, "span", "feature-check");
      setSvg(check, svg.check);
      check.setAttribute("aria-hidden", "true");
      append(item, "span", "", feature);
    }

    const bottom = append(card, "div", "product-bottom");
    const price = append(bottom, "div", "product-price");
    append(price, "span", "price-label", product.priceLabel || config.ui.priceLabel);
    append(price, "strong", "price-value", product.price || "");
    const actions = append(bottom, "div", "product-actions");
    const orderUrl = channelUrl(config, product.orderChannel, product.orderMessage);
    if (orderUrl) actions.append(makeLink(product.orderLabel, orderUrl, "button button-primary"));

    const demoUrl = safeWebUrl(product.demoUrl);
    if (demoUrl) {
      actions.append(makeLink(product.demoLabel || config.ui.demoLabel, demoUrl, "button button-secondary"));
    } else {
      const demo = append(actions, "button", "button button-unavailable", config.ui.demoUnavailable);
      demo.type = "button";
      demo.disabled = true;
    }
  });
}

function renderBenefits(config) {
  const section = document.querySelector("#benefits");
  const container = append(section, "div", "container-shell");
  addSectionHeading(container, config.sections.benefits);
  const grid = append(container, "div", "benefits-grid");
  config.benefits.forEach((item, index) => {
    const card = append(grid, "article", "benefit-card");
    const top = append(card, "div", "benefit-card-top");
    append(top, "p", "eyebrow", `A${index + 1} //`);
    const icon = append(top, "span", "benefit-mark");
    setSvg(icon, benefitIcons[index % benefitIcons.length]);
    icon.setAttribute("aria-hidden", "true");
    append(card, "h3", "benefit-title", item.title);
    append(card, "p", "benefit-text", item.text);
  });
}

function renderPurchase(config) {
  const section = document.querySelector("#purchase");
  const container = append(section, "div", "container-shell");
  addSectionHeading(container, config.sections.purchase);
  const steps = append(container, "ol", "steps-grid");
  config.purchaseSteps.forEach((step, index) => {
    const item = append(steps, "li", "step-item");
    append(item, "span", "step-number", String(index + 1).padStart(2, "0"));
    append(item, "h3", "step-title", step.title);
    append(item, "p", "step-text", step.text);
  });

  const telegram = channelUrl(config, "telegram");
  if (telegram) {
    const action = append(container, "div", "purchase-action");
    action.append(makeLink(config.sections.purchase.ctaLabel, telegram, "button button-primary"));
  }
}

function renderFaq(config) {
  const section = document.querySelector("#faq");
  const container = append(section, "div", "container-shell");
  addSectionHeading(container, config.sections.faq);
  const list = append(container, "div", "faq-list");
  config.faq.forEach((item, index) => {
    const entry = append(list, "article", "faq-item");
    const button = append(entry, "button", "faq-question", item.question);
    const answerId = `faq-answer-${index + 1}`;
    button.type = "button";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", answerId);
    const icon = append(button, "span", "faq-icon", "+");
    icon.setAttribute("aria-hidden", "true");
    const answer = append(entry, "div", "faq-answer");
    answer.id = answerId;
    answer.setAttribute("role", "region");
    answer.setAttribute("aria-labelledby", `faq-question-${index + 1}`);
    answer.hidden = true;
    button.id = `faq-question-${index + 1}`;
    append(answer, "p", "", item.answer);
  });
}

function renderContacts(config) {
  const footer = document.querySelector("#contacts");
  const container = append(footer, "div", "container-shell footer-main");
  const about = append(container, "div", "footer-about");
  append(about, "p", "eyebrow", config.sections.contacts.index);
  append(about, "h2", "footer-title", config.sections.contacts.heading);
  append(about, "p", "footer-lead", config.sections.contacts.subtitle);
  append(about, "p", "footer-brand-name", config.brand.name);
  if (config.contacts.requisites) {
    const requisites = append(about, "div", "footer-meta");
    append(requisites, "span", "footer-meta-label", config.ui.requisitesLabel);
    append(requisites, "p", "", config.contacts.requisites);
  }
  if (config.brand.workingHours) {
    const hours = append(about, "p", "footer-meta-line");
    append(hours, "span", "footer-meta-label", `${config.ui.workingHoursLabel}: `);
    append(hours, "span", "", config.brand.workingHours);
  }
  if (config.brand.city) {
    const city = append(about, "p", "footer-meta-line");
    append(city, "span", "footer-meta-label", `${config.ui.cityLabel}: `);
    append(city, "span", "", config.brand.city);
  }
  if (config.contacts.legalNote) append(about, "p", "footer-legal", config.contacts.legalNote);

  const contactGrid = append(container, "div", "contact-grid");
  const channels = [
    ["telegram", config.contacts.channelLabels.telegram, config.contacts.telegram],
    ["vk", config.contacts.channelLabels.vk, config.contacts.vk],
    ["max", config.contacts.channelLabels.max, config.contacts.max],
    ["phone", config.ui.phoneLabel, config.contacts.phone],
    ["email", config.ui.emailLabel, config.contacts.email],
  ];
  channels.forEach(([channel, label]) => {
    const href = channelUrl(config, channel);
    if (!href) return;
    contactGrid.append(
      makeLink(label, href, "contact-link", channel !== "phone" && channel !== "email"),
    );
  });

  const bottom = append(footer, "div", "container-shell footer-bottom");
  append(bottom, "p", "copyright", `© ${config.brand.year} ${config.brand.name}`);
  const status = append(bottom, "p", "footer-status");
  const dot = append(status, "span", "status-dot");
  dot.setAttribute("aria-hidden", "true");
  append(status, "span", "", config.brand.statusLabel);
}

export function renderSite(config) {
  document.title = config.seo.title;
  document.querySelector('meta[name="description"]').content = config.seo.description;
  renderHeader(config);
  renderHero(config);
  renderCatalog(config);
  renderBenefits(config);
  renderPurchase(config);
  renderFaq(config);
  renderContacts(config);
}
