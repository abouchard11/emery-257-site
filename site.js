/* Emery 257 demo — page-level behaviours (active nav, spotlight, FAQ, hero load) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Hero line-mask reveal after first paint */
  const hero = $(".hero");
  const ready = () => hero && hero.classList.add("is-ready");
  requestAnimationFrame(() => requestAnimationFrame(ready));
  window.addEventListener("load", ready, { once: true });

  /* Active section in the nav — last section whose top is above 45% of the viewport */
  const links = $$(".nav__links a[href^='#']");
  const sections = links
    .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
    .filter(Boolean);
  let navTick = false;
  const updateActive = () => {
    navTick = false;
    const line = window.innerHeight * 0.45;
    let current = null;
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top <= line) current = s;
    });
    links.forEach((l) =>
      l.classList.toggle("is-active", current && l.getAttribute("href") === `#${current.id}`)
    );
  };
  if (sections.length) {
    window.addEventListener("scroll", () => {
      if (!navTick) { navTick = true; requestAnimationFrame(updateActive); }
    }, { passive: true });
    updateActive();
  }

  /* Pointer spotlight on product cards */
  $$(".product").forEach((card) => {
    const media = $(".product__media", card);
    if (!media) return;
    card.addEventListener("pointermove", (e) => {
      const r = media.getBoundingClientRect();
      media.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      media.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  });

  /* FAQ — one open at a time */
  const faqs = $$(".faq__item");
  faqs.forEach((d) =>
    d.addEventListener("toggle", () => {
      if (d.open) faqs.forEach((o) => { if (o !== d) o.open = false; });
    })
  );
})();
