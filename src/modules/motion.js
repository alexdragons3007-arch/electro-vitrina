export function initializeMotion() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealTargets = document.querySelectorAll(
    ".hero-copy, .hero-panel, .section-heading, .product-card, .benefit-card, .step-item, .faq-list, .footer-about, .contact-grid",
  );
  const revealTargetsList = [...revealTargets];

  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
    );

    for (const target of revealTargetsList) {
      target.classList.add("reveal-on-scroll");
      observer.observe(target);
    }
  } else {
    for (const target of revealTargetsList) target.classList.add("is-visible");
  }

  const supportsTilt =
    !reducedMotion.matches &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    window.innerWidth > 900;
  if (!supportsTilt) return;

  const cards = document.querySelectorAll(".product-card, .benefit-card");
  for (const card of cards) {
    card.addEventListener("pointermove", (event) => {
      if (reducedMotion.matches) return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${y * -3}deg) rotateY(${x * 3}deg) translateY(-2px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("transform");
    });
  }
}
