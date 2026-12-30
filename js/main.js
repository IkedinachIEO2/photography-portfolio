// ============================================
// MAIN — entry point
// ============================================

// --------------------------------------------
// 1. Scroll reveal
// --------------------------------------------
(function initReveal() {
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (!revealEls.length) return;

  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  function observeReveal(els) {
    els.forEach((el) => io.observe(el));
  }

  observeReveal(revealEls);

  window.Main = window.Main || {};
  window.Main.observeReveal = observeReveal;
})();

// --------------------------------------------
// 2. Footer year
// --------------------------------------------
(function initYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

// --------------------------------------------
// 2b. Mobile nav toggle
// --------------------------------------------
(function initNav() {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
})();

// --------------------------------------------
// 3. Bootstrap data flow
// --------------------------------------------

(async function initData() {
  if (!window.Sheets) {
    console.warn("[main.js] Sheets API not found");
    hideLoadingScreen();
    return;
  }

  const photos = await window.Sheets.loadPhotos();

  if (!photos.length) {
    const grid = document.getElementById("collection-grid");
    if (grid) {
      grid.innerHTML = '<p class="empty">Could not load work. Please refresh.</p>';
    }
    console.warn("[main.js] No photos returned from Sheets.");
    applyConfigText();
    initMobileCta();
    hideLoadingScreen();
    return;
  }

  // Hero: pass the full featured list so renderHero can crossfade
  if (window.Render && typeof window.Render.renderHero === "function") {
    const heroPhoto = window.Sheets.getHeroPhoto(photos);
    const featured = photos.filter((p) => p.featured);
    window.Render.renderHero(heroPhoto, featured);
  }

  // Collections marquee
  if (window.Render && typeof window.Render.renderCollections === "function") {
    window.Render.renderCollections(photos);
  }

  // Config tab values → status badge, packages note, response-time line
  applyConfigText();

  // Sticky mobile CTA visibility
  initMobileCta();

  // Hide the loading overlay once everything is rendered
  hideLoadingScreen();
})();

// --------------------------------------------
// 3a. Apply Config tab values to the page
// --------------------------------------------
function applyConfigText() {
  const cfg = window.SheetsConfig || {};

  const statusEls = document.querySelectorAll("[data-config='booking_status']");
  statusEls.forEach((el) => {
    if (cfg.booking_status) el.textContent = cfg.booking_status;
  });

  const noteEls = document.querySelectorAll("[data-config='booking_note']");
  noteEls.forEach((el) => {
    if (cfg.booking_note) el.textContent = cfg.booking_note;
  });

  const availEls = document.querySelectorAll("[data-config='availability_line']");
  availEls.forEach((el) => {
    if (cfg.availability_line) el.textContent = cfg.availability_line;
  });

  const respEls = document.querySelectorAll("[data-config='response_time']");
  respEls.forEach((el) => {
    if (cfg.response_time) el.textContent = cfg.response_time;
  });
}

// --------------------------------------------
// 3b. Sticky mobile CTA
// --------------------------------------------
function initMobileCta() {
  const cta = document.getElementById("mobile-cta");
  if (!cta) return;

  const onScroll = () => {
    if (window.scrollY > 400) cta.classList.add("is-visible");
    else cta.classList.remove("is-visible");
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// --------------------------------------------
// 3c. Loading screen
// --------------------------------------------
function hideLoadingScreen() {
  const el = document.getElementById("loading-screen");
  if (!el) return;

  // Small delay so the fade is perceptible even on fast loads
  setTimeout(() => {
    el.classList.add("is-hidden");
    setTimeout(() => el.remove(), 500);
  }, 200);
}
// --------------------------------------------
// 3a. Apply Config tab values to the page
// --------------------------------------------
function applyConfigText() {
  const cfg = window.SheetsConfig || {};

  // Booking status in hero and contact head
  const statusEls = document.querySelectorAll("[data-config='booking_status']");
  statusEls.forEach((el) => {
    if (cfg.booking_status) el.textContent = cfg.booking_status;
  });

  // Booking note in packages section
  const noteEls = document.querySelectorAll("[data-config='booking_note']");
  noteEls.forEach((el) => {
    if (cfg.booking_note) el.textContent = cfg.booking_note;
  });

  // Availability line
  const availEls = document.querySelectorAll("[data-config='availability_line']");
  availEls.forEach((el) => {
    if (cfg.availability_line) el.textContent = cfg.availability_line;
  });

  // Response time under contact form
  const respEls = document.querySelectorAll("[data-config='response_time']");
  respEls.forEach((el) => {
    if (cfg.response_time) el.textContent = cfg.response_time;
  });
}

// --------------------------------------------
// 3b. Sticky mobile CTA
// --------------------------------------------
function initMobileCta() {
  const cta = document.getElementById("mobile-cta");
  if (!cta) return;

  const onScroll = () => {
    if (window.scrollY > 400) cta.classList.add("is-visible");
    else cta.classList.remove("is-visible");
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// --------------------------------------------
// 3b. Sticky mobile CTA
// --------------------------------------------
function initMobileCta() {
  const cta = document.getElementById("mobile-cta");
  if (!cta) return;

  const onScroll = () => {
    if (window.scrollY > 400) cta.classList.add("is-visible");
    else cta.classList.remove("is-visible");
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // set initial state
}

// --------------------------------------------
// 4. Contact form
// --------------------------------------------
(function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const statusEl = document.getElementById("form-status");
  const SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbwuUquaWAz4xA0yscEgaowMUP6lYQ0xUICKoHtejp6U9p2jFzTFDaGa-9bondS0s5DucQ/exec";

  // Pre-fill subject when arriving from a "Book this package" link
  // e.g. contact.html?package=wedding-full
  const params = new URLSearchParams(window.location.search);
  const pkg = params.get("package");
  if (pkg && form.subject && !form.subject.value) {
    const readable = pkg
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    form.subject.value = `Booking enquiry — ${readable}`;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (statusEl) statusEl.textContent = "Sending…";

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone ? form.phone.value.trim() : "",
      preferred: form.preferred ? form.preferred.value : "email",
      subject: form.subject.value.trim(),
      message: form.message.value.trim(),
      website: form.website ? form.website.value.trim() : "",
    };

    // Honeypot: if filled, silently pretend success
    if (payload.website) {
      if (statusEl) statusEl.textContent = "Message sent — thank you.";
      form.reset();
      return;
    }

    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (result.ok) {
        if (statusEl) statusEl.textContent = "Message sent — thank you.";
        form.reset();
      } else {
        if (statusEl) {
          statusEl.textContent =
            "Something went wrong. Please try again, or email directly.";
        }
        console.error("[contact]", result.error);
      }
    } catch (err) {
      if (statusEl) {
        statusEl.textContent =
          "Network error. Please try again, or email directly.";
      }
      console.error("[contact]", err);
    }
  });
})();

function hideLoadingScreen() {
  const el = document.getElementById("loading-screen");
  if (!el) return;
  // Small delay so the fade is perceptible even on fast loads
  setTimeout(() => {
    el.classList.add("is-hidden");
    // Remove from DOM after the fade completes to free the fixed overlay
    setTimeout(() => el.remove(), 500);
  }, 200);
}