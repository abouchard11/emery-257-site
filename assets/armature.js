/* ==========================================================================
   Armature — motion.js
   Dependency-free behaviours: scroll progress, nav state, reveals, count-up,
   parallax, ticker duplication, mobile menu, static-demo form handling.
   Usage: <script src="armature.js" defer></script>
   ========================================================================== */

(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* --- Scroll progress + nav state --------------------------------------- */
  const nav = $(".nav");
  const progress = $(".scroll-progress");
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle("is-scrolled", y > 24);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty("--progress", max > 0 ? Math.min(y / max, 1) : 0);
    }
    parallax.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;
      const mid = rect.top + rect.height / 2 - vh / 2;
      const speed = parseFloat(el.dataset.parallax || "0.12");
      el.style.transform = `translate3d(0, ${(mid * speed).toFixed(1)}px, 0) scale(${el.dataset.parallaxScale || 1})`;
    });
    ticking = false;
  };
  const requestScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  };
  const parallax = reduced ? [] : $$("[data-parallax]");

  /* --- Mobile menu -------------------------------------------------------- */
  $$(".nav__burger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = nav.dataset.open === "true";
      nav.dataset.open = String(!open);
      btn.setAttribute("aria-expanded", String(!open));
    });
  });
  $$(".nav__links a").forEach((a) =>
    a.addEventListener("click", () => { if (nav) nav.dataset.open = "false"; })
  );

  /* --- Reveal on scroll --------------------------------------------------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* --- Mineral bars (scaleX from custom property --v) -------------------- */
  const bars = $$(".minerals");
  if (bars.length) {
    if ("IntersectionObserver" in window && !reduced) {
      const barIO = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("is-in"); barIO.unobserve(e.target); }
        }),
        { threshold: 0.25 }
      );
      bars.forEach((b) => barIO.observe(b));
    } else {
      bars.forEach((b) => b.classList.add("is-in"));
    }
  }

  /* --- Count-up numbers --------------------------------------------------- */
  const counters = $$("[data-count]");
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    if (reduced) { el.textContent = prefix + target.toFixed(decimals) + suffix; return; }
    const dur = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      const cIO = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (e.isIntersecting) { runCounter(e.target); cIO.unobserve(e.target); }
        }),
        { threshold: 0.5 }
      );
      counters.forEach((c) => cIO.observe(c));
    } else {
      counters.forEach(runCounter);
    }
  }

  /* --- Ticker: duplicate track so the -50% loop is seamless --------------- */
  $$(".ticker__track").forEach((track) => {
    const clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    track.parentElement.appendChild(clone);
  });

  /* --- Forms: static demo success state ---------------------------------- */
  $$("form[data-static-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const name = form.querySelector("input[name=name], input[name=first_name]");
      const greeting = form.querySelector("[data-success-name]");
      if (greeting && name && name.value) greeting.textContent = `Thank you, ${name.value.trim().split(" ")[0]}.`;
      try {
        const data = Object.fromEntries(new FormData(form).entries());
        localStorage.setItem("armature:form:" + (form.id || "form"), JSON.stringify({ ...data, at: Date.now() }));
      } catch (_) { /* private mode */ }
      form.classList.add("is-sent");
    });
  });

  /* --- Year stamps -------------------------------------------------------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  window.addEventListener("scroll", requestScroll, { passive: true });
  window.addEventListener("resize", requestScroll, { passive: true });
  onScroll();
})();
