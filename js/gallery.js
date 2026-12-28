// ============================================
// GALLERY — work page filtering + lightbox
// Depends on window.Sheets (sheets.js) and
// window.Render (render.js).
// ============================================

let allPhotos = [];
let activeCategory = "all";

/**
 * Build the category filter bar from the data.
 */
function renderFilters(categories, container) {
  if (!container) return;
  container.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.className = "filter-btn is-active";
  allBtn.dataset.category = "all";
  allBtn.textContent = "All";
  container.appendChild(allBtn);

  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "filter-btn";
    btn.dataset.category = cat;
    btn.textContent = cat;
    container.appendChild(btn);
  });

  container.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;

    activeCategory = btn.dataset.category;

    container.querySelectorAll(".filter-btn").forEach((b) =>
      b.classList.toggle("is-active", b === btn)
    );

    applyFilter();
  });
}

/**
 * Filter allPhotos by activeCategory and render cards.
 */
function applyFilter() {
  const grid = document.getElementById("gallery-grid");
  if (!grid) return;

  const filtered =
    activeCategory === "all"
      ? allPhotos
      : allPhotos.filter((p) => p.category === activeCategory);

  renderGalleryCards(filtered, grid);
}

/**
 * Render cards into the grid.
 */
function renderGalleryCards(photos, grid) {
  grid.innerHTML = "";

  if (!photos.length) {
    grid.innerHTML = '<p class="empty">No work in this category yet.</p>';
    return;
  }

  photos.forEach((photo) => {
    const card = document.createElement("button");
    card.className = "gallery-card";
    card.type = "button";
    card.setAttribute("aria-label", `Open ${photo.title || "photograph"}`);
    card.dataset.image = photo.image_url;
    card.dataset.title = photo.title || "";
    card.dataset.caption = photo.caption || "";
    card.setAttribute("data-reveal", "");

    const img = document.createElement("img");
    img.src = photo.image_url;
    img.alt = photo.alt_text || photo.title || "Photograph";
    img.loading = "lazy";
    img.decoding = "async";
    card.appendChild(img);

    if (photo.title) {
      const label = document.createElement("span");
      label.className = "gallery-card-label";
      label.textContent = photo.title;
      card.appendChild(label);
    }

    card.addEventListener("click", () => openLightbox(photo));
    grid.appendChild(card);
  });

  // Re-observe new cards for reveal animation
  if (window.Main && typeof window.Main.observeReveal === "function") {
    window.Main.observeReveal(grid.querySelectorAll("[data-reveal]"));
  } else {
    grid.querySelectorAll("[data-reveal]").forEach((el) =>
      el.classList.add("is-visible")
    );
  }
}

// ============================================
// LIGHTBOX
// ============================================
let lightboxEl = null;

function ensureLightbox() {
  if (lightboxEl) return lightboxEl;

  lightboxEl = document.createElement("div");
  lightboxEl.className = "lightbox";
  lightboxEl.setAttribute("role", "dialog");
  lightboxEl.setAttribute("aria-modal", "true");
  lightboxEl.setAttribute("aria-hidden", "true");

  lightboxEl.innerHTML = `
    <div class="lightbox-backdrop"></div>
    <figure class="lightbox-figure">
      <img class="lightbox-img" alt="" />
      <figcaption class="lightbox-caption"></figcaption>
    </figure>
    <button class="lightbox-close" aria-label="Close">×</button>
  `;

  document.body.appendChild(lightboxEl);

  lightboxEl.querySelector(".lightbox-backdrop")
    .addEventListener("click", closeLightbox);
  lightboxEl.querySelector(".lightbox-close")
    .addEventListener("click", closeLightbox);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  return lightboxEl;
}

function openLightbox(photo) {
  const lb = ensureLightbox();
  const img = lb.querySelector(".lightbox-img");
  const caption = lb.querySelector(".lightbox-caption");

  img.src = photo.image_url;
  img.alt = photo.alt_text || photo.title || "Photograph";

  const parts = [];
  if (photo.title) parts.push(photo.title);
  if (photo.caption) parts.push(photo.caption);
  caption.textContent = parts.join(" — ");

  lb.classList.add("is-open");
  lb.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  if (!lightboxEl) return;
  lightboxEl.classList.remove("is-open");
  lightboxEl.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

// ============================================
// INIT
// ============================================
(async function initGallery() {
  const grid = document.getElementById("gallery-grid");
  if (!grid) return; // not on the work page

  if (!window.Sheets) {
    console.warn("[gallery.js] Sheets API not loaded");
    return;
  }

  allPhotos = await window.Sheets.loadPhotos();

  if (!allPhotos.length) {
    grid.innerHTML = '<p class="empty">No work published yet.</p>';
    return;
  }

  const categories = [...new Set(allPhotos.map((p) => p.category))];

  const filterBar = document.getElementById("filter-bar");
  if (filterBar) renderFilters(categories, filterBar);

  applyFilter();
})();

// Expose for debugging / other scripts
window.Gallery = {
  openLightbox,
  closeLightbox,
  applyFilter,
};