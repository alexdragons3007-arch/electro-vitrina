const svg = {
  arrow:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10 5l5 5-5 5" /></svg>',
  check:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg>',
  menu:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>',
};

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

function createPreview(product) {
  const productId = product.id;
  const preview = element("div", `product-preview preview-${productId}`);
  const label = element("span", "preview-corner", window.SITE_CONFIG.ui.previewCorner);
  preview.append(label);
  const art = element("div", "preview-art");
  if (productId === "electrician-landing") {
    art.innerHTML =
      '<svg viewBox="0 0 420 150"><rect x="14" y="12" width="392" height="126" rx="8"/><path d="M30 30h62M355 30h34M30 48h170M30 61h118M30 92h80M30 105h42"/><rect x="282" y="79" width="106" height="43" rx="4"/><path d="M296 93h68M296 105h46"/></svg>';
  } else if (productId === "panel-configurator") {
    art.innerHTML =
      '<svg viewBox="0 0 420 150"><rect x="14" y="12" width="392" height="126" rx="8"/><rect x="30" y="29" width="198" height="30" rx="4"/><rect x="30" y="70" width="198" height="30" rx="4"/><rect x="30" y="111" width="198" height="14" rx="4"/><rect x="250" y="29" width="138" height="96" rx="6"/><path d="M45 44h106M45 85h122M266 51h106M266 67h68M266 96h74"/></svg>';
  } else {
    art.innerHTML =
      '<svg viewBox="0 0 420 150"><path d="M104 75h98M218 75h98"/><rect x="30" y="42" width="74" height="66" rx="10"/><rect x="173" y="42" width="74" height="66" rx="10"/><rect x="316" y="42" width="74" height="66" rx="10"/><circle cx="67" cy="75" r="10"/><circle cx="210" cy="75" r="10"/><circle cx="353" cy="75" r="10"/></svg>';
  }
  const illustration = art.querySelector("svg");
  illustration.setAttribute("role", "img");
  illustration.setAttribute("aria-label", product.previewLabel);
  preview.append(art);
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
    } else if (product.id !== "custom-tool") {
      append(actions, "p", "demo-note", config.ui.demoUnavailable);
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
    const icon = append(top, "span", "benefit-mark", "+");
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
