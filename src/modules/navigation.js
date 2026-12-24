export function initializeNavigation() {
  const button = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#mobile-navigation");
  if (!button || !menu) return;

  const setOpen = (isOpen) => {
    button.setAttribute("aria-expanded", String(isOpen));
    button.setAttribute("aria-label", isOpen ? window.SITE_CONFIG.ui.menuClose : window.SITE_CONFIG.ui.menuOpen);
    menu.hidden = !isOpen;
  };

  button.addEventListener("click", () => {
    setOpen(button.getAttribute("aria-expanded") !== "true");
  });

  menu.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      button.focus();
    }
  });
}
