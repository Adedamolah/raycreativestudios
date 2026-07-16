/* ═══════════════════════════════════════════════════════
   RAY CREATIVE STUDIO — script.js
   Interactions: preloader, nav, reveals, filters,
   lightbox, slider, counters, form, misc UI
   ═══════════════════════════════════════════════════════ */

(function () {
  "use strict";

  /* ─── PRELOADER ─── */
  const preloader = document.getElementById("preloader");
  window.addEventListener("load", () => {
    setTimeout(() => preloader.classList.add("done"), 500);
  });
  // Safety fallback in case load hangs
  setTimeout(() => preloader.classList.add("done"), 3500);

  /* ─── STICKY HEADER ─── */
  const header = document.getElementById("header");
  const toTop = document.getElementById("toTop");

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 40);
    toTop.classList.toggle("show", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );

  /* ─── MOBILE MENU ─── */
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  const toggleMenu = (force) => {
    const open = force !== undefined ? force : !mobileMenu.classList.contains("open");
    mobileMenu.classList.toggle("open", open);
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  hamburger.addEventListener("click", () => toggleMenu());
  mobileLinks.forEach((link) =>
    link.addEventListener("click", () => toggleMenu(false))
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggleMenu(false);
  });

  /* ─── ACTIVE NAV LINK ON SCROLL ─── */
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = [...document.querySelectorAll("section[id]")];

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((l) =>
            l.classList.toggle(
              "active",
              l.getAttribute("href") === `#${entry.target.id}`
            )
          );
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* ─── SCROLL REVEAL (with stagger) ─── */
  const revealEls = document.querySelectorAll(".reveal");

  // Stagger siblings inside the same parent for a cascading effect
  const groups = new Map();
  revealEls.forEach((el) => {
    const parent = el.parentElement;
    if (!groups.has(parent)) groups.set(parent, 0);
    const idx = groups.get(parent);
    el.style.setProperty("--d", `${Math.min(idx * 0.09, 0.5)}s`);
    groups.set(parent, idx + 1);
  });

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ─── ANIMATED COUNTERS ─── */
  const counters = document.querySelectorAll(".counter");
  const counterObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = +el.dataset.target;
        const duration = 1600;
        const start = performance.now();

        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
          el.textContent = Math.round(target * eased);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => counterObserver.observe(c));

  /* ─── PORTFOLIO FILTER ─── */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryItems = document.querySelectorAll(".g-item");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      galleryItems.forEach((item) => {
        const match = filter === "all" || item.dataset.cat === filter;
        item.classList.toggle("hide", !match);
        if (match) {
          item.classList.remove("visible");
          // Re-trigger reveal for freshly shown items
          requestAnimationFrame(() =>
            requestAnimationFrame(() => item.classList.add("visible"))
          );
        }
      });
    });
  });

  /* ─── LIGHTBOX ─── */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCaption = document.getElementById("lbCaption");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");
  let currentIndex = 0;

  const visibleItems = () =>
    [...galleryItems].filter((i) => !i.classList.contains("hide"));

  const openLightbox = (item) => {
    const items = visibleItems();
    currentIndex = items.indexOf(item);
    showSlide(items[currentIndex]);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const showSlide = (item) => {
    const img = item.querySelector("img");
    const title = item.querySelector("h4")?.textContent || "";
    const cat = item.querySelector("figcaption span")?.textContent || "";
    lbImg.src = img.src.replace("w=800", "w=1400");
    lbImg.alt = img.alt;
    lbCaption.textContent = `${title} — ${cat}`;
  };

  const stepLightbox = (dir) => {
    const items = visibleItems();
    currentIndex = (currentIndex + dir + items.length) % items.length;
    showSlide(items[currentIndex]);
  };

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  galleryItems.forEach((item) =>
    item.addEventListener("click", () => openLightbox(item))
  );
  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => stepLightbox(-1));
  lbNext.addEventListener("click", () => stepLightbox(1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  /* ─── TESTIMONIAL SLIDER ─── */
  const slides = document.querySelectorAll(".slide");
  const dotsWrap = document.getElementById("dots");
  const prevBtn = document.getElementById("prevSlide");
  const nextBtn = document.getElementById("nextSlide");
  let slideIndex = 0;
  let autoTimer;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", `Go to testimonial ${i + 1}`);
    dot.addEventListener("click", () => goToSlide(i));
    dotsWrap.appendChild(dot);
  });
  const dots = dotsWrap.querySelectorAll(".dot");

  const goToSlide = (i) => {
    slideIndex = (i + slides.length) % slides.length;
    slides.forEach((s, idx) =>
      s.classList.toggle("active", idx === slideIndex)
    );
    dots.forEach((d, idx) => d.classList.toggle("active", idx === slideIndex));
    restartAuto();
  };

  const restartAuto = () => {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goToSlide(slideIndex + 1), 6000);
  };

  slides[0].classList.add("active");
  prevBtn.addEventListener("click", () => goToSlide(slideIndex - 1));
  nextBtn.addEventListener("click", () => goToSlide(slideIndex + 1));
  restartAuto();

  // Pause auto-slide on hover (desktop nicety)
  const slider = document.getElementById("slider");
  slider.addEventListener("mouseenter", () => clearInterval(autoTimer));
  slider.addEventListener("mouseleave", restartAuto);

  /* ─── CONTACT FORM ─── */
  const form = document.getElementById("contactForm");
  const toast = document.getElementById("toast");
  let toastTimer;

  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 4500);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    form.querySelectorAll("[required]").forEach((field) => {
      const empty = !field.value.trim();
      const badEmail =
        field.type === "email" &&
        field.value.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());

      field.classList.toggle("error", empty || badEmail);
      if (empty || badEmail) valid = false;
    });

    if (!valid) {
      showToast("Please fill in the highlighted fields correctly.");
      return;
    }

    const name = form.name.value.trim().split(" ")[0];
    form.reset();
    form.querySelectorAll(".error").forEach((f) => f.classList.remove("error"));
    showToast(`Thank you, ${name}! Your booking request has been sent. We'll reply within 24 hours.`);
  });

  // Clear error state while typing
  form.addEventListener("input", (e) => {
    if (e.target.classList.contains("error")) e.target.classList.remove("error");
  });

  /* ─── FOOTER YEAR ─── */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
