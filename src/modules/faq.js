export function initializeFaq() {
  const buttons = [...document.querySelectorAll(".faq-question")];
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const shouldOpen = button.getAttribute("aria-expanded") !== "true";
      for (const otherButton of buttons) {
        const answer = document.getElementById(otherButton.getAttribute("aria-controls"));
        const isOpen = otherButton === button && shouldOpen;
        otherButton.setAttribute("aria-expanded", String(isOpen));
        if (answer) answer.hidden = !isOpen;
      }
    });
  }
}
