// ============================================
// GALLERY — work page filtering + lightbox
// Reads ?category= and ?collection= from URL,
// reflects filter state in the URL.
// ============================================

let allPhotos = [];
let activeCategory = "all";
let activeCollection = null;

function renderFilters(categories, container) {
  if (!container) return;
  container.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.className = "filter-btn" + (activeCategory === "all" ? " is-active" : "");
  allBtn.dataset.category = "all";
  allBtn.textContent = "All";
  container.appendChild(allBtn);

  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "filter-btn" + (cat === activeCategory ? " is-active" : "");
    btn.dataset.category = cat;
    btn.textContent = cat;
    container.appendChild(btn);
  });

  container.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;

    activeCategory = btn.dataset.category;
    activeCollection = null;

    container.querySelectorAll(".filter-btn").forEach((b) =>
      b.classList.toggle("is-active", b === btn)
    );

    syncURL();
    applyFilter();
  });
}

function syncURL() {
  const params = new URLSearchParams(window.location.search);
  if (activeCategory === "all") params.delete("category");
  else params.set("category", activeCategory);
  params.delete("collection");
  const qs = params.toString();
  const newUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState({}, "", newUrl);
}

function applyFilter() {
  const grid = document.getElementById("gallery-grid");
  if (!grid) return;

  let filtered = allPhotos;

  if (activeCollection) {
    filtered = filtered.filter(
      (p) => (p.collection || "").toLowerCase() === activeCollection.toLowerCase()
    );
  } else if (activeCategory !== "all") {
    filtered = filtered.filter((p) => p.category === activeCategory);
  }

  renderGalleryCards(filtered, grid);
}

function renderGalleryCards(photos, grid) {
  grid.innerHTML = "";

  if (!photos.length) {
    grid.innerHTML = '<p class="empty">No work in this view yet.</p>';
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

    card.addEventListener("click", () => openLightbox(photo, photos));
    grid.appendChild(card);
  });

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
let lastFocused = null;
let lightboxKeydownHandler = null;

function ensureLightbox() {
  if (lightboxEl) return lightboxEl;

  lightboxEl = document.createElement("div");
  lightboxEl.className = "lightbox";
  lightboxEl.setAttribute("role", "dialog");
  lightboxEl.setAttribute("aria-modal", "true");
  lightboxEl.setAttribute("aria-hidden", "true");
  lightboxEl.setAttribute("aria-label", "Photo viewer");

  lightboxEl.innerHTML = `
    <div class="lightbox-backdrop" data-close></div>
    <figure class="lightbox-figure">
      <img class="lightbox-img" alt="" />
      <figcaption class="lightbox-caption"></figcaption>
    </figure>
    <button class="lightbox-close" type="button" aria-label="Close photo viewer">×</button>
    <button class="lightbox-nav lightbox-prev" type="button" aria-label="Previous photo">←</button>
    <button class="lightbox-nav lightbox-next" type="button" aria-label="Next photo">→</button>
  `;

  document.body.appendChild(lightboxEl);

  // Backdrop + close button
  lightboxEl.querySelector("[data-close]").addEventListener("click", closeLightbox);
  lightboxEl.querySelector(".lightbox-close").addEventListener("click", closeLightbox);

  // Prev / next
  lightboxEl.querySelector(".lightbox-prev").addEventListener("click", () => stepLightbox(-1));
  lightboxEl.querySelector(".lightbox-next").addEventListener("click", () => stepLightbox(1));

  // Keyboard: Escape to close, arrows to navigate, Tab trapped inside
  lightboxKeydownHandler = (e) => {
    if (!lightboxEl.classList.contains("is-open")) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeLightbox();
      return;
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepLightbox(-1);
      return;
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepLightbox(1);
      return;
    }

    if (e.key === "Tab") {
      const focusable = lightboxEl.querySelectorAll(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  document.addEventListener("keydown", lightboxKeydownHandler);

  return lightboxEl;
}

// Track the current lightbox list so prev/next works
let lightboxList = [];
let lightboxIndex = 0;

function openLightbox(photo, list) {
  const lb = ensureLightbox();

  // Build navigation list: use provided list, or fall back to current grid
  if (Array.isArray(list) && list.length) {
    lightboxList = list;
  } else {
    const grid = document.getElementById("gallery-grid") || document.getElementById("collection-grid");
    if (grid) {
      // Derive from current DOM cards (data-image / data-title)
      lightboxList = Array.from(grid.querySelectorAll(".gallery-card")).map((card) => ({
        image_url: card.dataset.image || "",
        title: card.dataset.title || "",
        caption: card.dataset.caption || "",
        alt_text: card.dataset.title || "Photograph",
      }));
    } else {
      lightboxList = [photo];
    }
  }

  lightboxIndex = Math.max(
    0,
    lightboxList.findIndex(
      (p) => (p.id || p.image_url) === (photo.id || photo.image_url)
    )
  );

  lastFocused = document.activeElement;

  updateLightboxContent();
  lb.classList.add("is-open");
  lb.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  // Move focus into the dialog
  const closeBtn = lb.querySelector(".lightbox-close");
  if (closeBtn) closeBtn.focus({ preventScroll: true });
}

function updateLightboxContent() {
  if (!lightboxEl) return;
  const photo = lightboxList[lightboxIndex];
  if (!photo) return;

  const img = lightboxEl.querySelector(".lightbox-img");
  const caption = lightboxEl.querySelector(".lightbox-caption");
  const prevBtn = lightboxEl.querySelector(".lightbox-prev");
  const nextBtn = lightboxEl.querySelector(".lightbox-next");

  img.src = photo.image_url;
  img.alt = photo.alt_text || photo.title || "Photograph";

  const parts = [];
  if (photo.title) parts.push(photo.title);
  if (photo.caption) parts.push(photo.caption);
  caption.textContent = parts.join(" — ");

  const hasPrev = lightboxIndex > 0;
  const hasNext = lightboxIndex < lightboxList.length - 1;

  prevBtn.disabled = !hasPrev;
  nextBtn.disabled = !hasNext;
  prevBtn.style.visibility = hasPrev ? "visible" : "hidden";
  nextBtn.style.visibility = hasNext ? "visible" : "hidden";

  // Preload neighbours for smoother arrows
  if (hasPrev) {
    const pre = new Image();
    pre.src = lightboxList[lightboxIndex - 1].image_url;
  }
  if (hasNext) {
    const pre = new Image();
    pre.src = lightboxList[lightboxIndex + 1].image_url;
  }
}

function stepLightbox(delta) {
  const nextIndex = lightboxIndex + delta;
  if (nextIndex < 0 || nextIndex >= lightboxList.length) return;
  lightboxIndex = nextIndex;
  updateLightboxContent();
}

function closeLightbox() {
  if (!lightboxEl || !lightboxEl.classList.contains("is-open")) return;

  lightboxEl.classList.remove("is-open");
  lightboxEl.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  // Clear image to free memory
  const img = lightboxEl.querySelector(".lightbox-img");
  if (img) img.src = "";

  // Restore focus to whatever opened the lightbox
  if (lastFocused && typeof lastFocused.focus === "function") {
    lastFocused.focus({ preventScroll: true });
  }
  lastFocused = null;
}

// ============================================
// INIT
// ============================================
(async function initGallery() {
  const grid = document.getElementById("gallery-grid");
  if (!grid) return;

  if (!window.Sheets) {
    console.warn("[gallery.js] Sheets API not loaded");
    return;
  }

  allPhotos = await window.Sheets.loadPhotos();

  if (!allPhotos.length) {
    grid.innerHTML = '<p class="empty">No work published yet.</p>';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const urlCategory = params.get("category");
  const urlCollection = params.get("collection");

  const categories = [...new Set(allPhotos.map((p) => p.category))];

  if (urlCollection) {
    activeCollection = urlCollection;
    activeCategory = "all";
  } else if (urlCategory && categories.includes(urlCategory)) {
    activeCategory = urlCategory;
  }

  const filterBar = document.getElementById("filter-bar");
  if (filterBar) renderFilters(categories, filterBar);

  applyFilter();
})();

window.Gallery = {
  openLightbox,
  closeLightbox,
  applyFilter,
};