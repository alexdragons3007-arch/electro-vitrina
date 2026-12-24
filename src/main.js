import "../src/styles/main.css";
import { renderSite } from "./modules/render.js";
import { initializeNavigation } from "./modules/navigation.js";
import { initializeFaq } from "./modules/faq.js";
import { initializeMotion } from "./modules/motion.js";

const config = window.SITE_CONFIG;

if (!config) {
  throw new Error("Не найден window.SITE_CONFIG. Проверьте подключение ./config.js.");
}

renderSite(config);
initializeNavigation();
initializeFaq();
initializeMotion();
