// ============================================
// MAIN — entry point
// Bootstraps reveal animations, footer year,
// and the Sheets → render data flow.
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

  // Expose so render.js can observe dynamically added elements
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
// 3. Bootstrap data flow
// Loads photos from Google Sheets, then
// hands them to render.js (if present).
// --------------------------------------------
(async function initData() {
  if (!window.Sheets) {
    console.warn("[main.js] Sheets API not found — is js/sheets.js loaded?");
    return;
  }

  const photos = await window.Sheets.loadPhotos();

  if (!photos.length) {
    console.warn("[main.js] No photos returned from Sheets.");
    return;
  }

  // Hero image (only on pages that have #hero-image)
  if (window.Render && typeof window.Render.renderHero === "function") {
    const heroPhoto = window.Sheets.getHeroPhoto(photos);
    window.Render.renderHero(heroPhoto);
  }

  // Collection grid (only on pages that have #collection-grid)
  if (window.Render && typeof window.Render.renderCollections === "function") {
    window.Render.renderCollections(photos);
  }

  // If render.js hasn't been written yet, just log so you can verify data
  if (!window.Render) {
    console.log("[main.js] Photos loaded (render.js not yet available):", photos);
  }
})();