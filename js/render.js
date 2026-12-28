// ============================================
// RENDER — turns Sheets data into DOM
// Populates #hero-image and #collection-grid.
// ============================================

/**
 * Build an <img> element with sensible loading attributes.
 */
function makeImage(src, alt, opts = {}) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt || "Photograph";
  img.loading = opts.loading || "lazy";
  img.decoding = "async";
  if (opts.sizes) img.sizes = opts.sizes;
  return img;
}

/**
 * Hero: first featured photo (or first photo overall)
 * into #hero-image inside the blob mask.
 */
function renderHero(photo) {
  const container = document.getElementById("hero-image");
  if (!container || !photo) return;

  container.innerHTML = "";
  const img = makeImage(photo.image_url, photo.alt_text || photo.title, {
    loading: "eager",
  });
  container.appendChild(img);
}

/**
 * Collection grid: one quirky-shaped card per photo.
 * Each card shows the image + a category/title label.
 * Cards get data-reveal so they fade up on scroll.
 */
function renderCollections(photos) {
  const grid = document.getElementById("collection-grid");
  if (!grid) return;

  if (!photos || !photos.length) {
    grid.innerHTML = '<p class="empty">No work published yet.</p>';
    return;
  }

  grid.innerHTML = "";

  photos.forEach((photo) => {
    const card = document.createElement("a");
    card.className = "collection-card";
    card.href = `project.html?id=${encodeURIComponent(photo.title || "")}`;
    card.setAttribute("data-reveal", "");

    const img = makeImage(photo.image_url, photo.alt_text || photo.title, {
      sizes: "(max-width: 700px) 100vw, (max-width: 900px) 50vw, 33vw",
    });
    card.appendChild(img);

    const label = document.createElement("span");
    label.className = "card-label";
    label.textContent = photo.title
      ? `${photo.category} — ${photo.title}`
      : photo.category;
    card.appendChild(label);

    grid.appendChild(card);
  });

  // Re-run the reveal observer for the new cards
  if (window.Main && typeof window.Main.observeReveal === "function") {
    window.Main.observeReveal(grid.querySelectorAll("[data-reveal]"));
  } else {
    // Fallback: if main.js doesn't expose observeReveal,
    // just show the cards immediately.
    grid.querySelectorAll("[data-reveal]").forEach((el) =>
      el.classList.add("is-visible")
    );
  }
}

// Expose API for main.js
window.Render = {
  renderHero,
  renderCollections,
};