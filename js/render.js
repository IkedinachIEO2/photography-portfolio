// ============================================
// RENDER — turns Sheets data into DOM
// Populates #hero-image and #collection-grid.
// ============================================

/**
 * Build an <img> element with sensible loading attributes.
 */
// ============================================
// RENDER — turns Sheets data into DOM
// ============================================
function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function makeImage(src, alt, opts = {}) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt || "Photograph";
  img.loading = opts.loading || "lazy";
  img.decoding = "async";
  if (opts.sizes) img.sizes = opts.sizes;
  return img;
}

let heroRotationTimer = null;

function renderHero(photo, featuredList) {
  const container = document.getElementById("hero-image");
  if (!container || !photo) return;

  const list = Array.isArray(featuredList) && featuredList.length
    ? featuredList
    : [photo];

  container.innerHTML = "";

  // Create image layers for crossfade
  list.forEach((p, i) => {
    const img = makeImage(p.image_url, p.alt_text || p.title, {
      loading: i === 0 ? "eager" : "lazy",
    });
    img.classList.add("hero-layer");
    if (i === 0) img.classList.add("is-active");
    container.appendChild(img);
  });

  const layers = container.querySelectorAll(".hero-layer");
  if (layers.length <= 1) return;

  let current = 0;
  heroRotationTimer = setInterval(() => {
    layers[current].classList.remove("is-active");
    current = (current + 1) % layers.length;
    layers[current].classList.add("is-active");
  }, 6000);
}
function renderCollections(photos) {
  const grid = document.getElementById("collection-grid");
  if (!grid) return;

  if (!photos || !photos.length) {
    grid.innerHTML = '<p class="empty">No work published yet.</p>';
    return;
  }

  // One cover per collection, featured photo first
  const byCollection = photos.reduce((acc, p) => {
    const key = p.collection || p.category;
    if (!acc[key]) acc[key] = [];
    acc[key].push(p);
    return acc;
  }, {});

  const covers = Object.entries(byCollection).map(([name, list]) => ({
    name,
    cover: list.find((p) => p.featured) || list[0],
    count: list.length,
  }));

  const buildCard = (item) => {
    const card = document.createElement("a");
    card.className = "marquee-card";
    card.href = `collection.html?name=${encodeURIComponent(item.name)}`;
    card.setAttribute("aria-label", `Go to album: ${item.name}`);

    const img = makeImage(item.cover.image_url, item.cover.alt_text || item.name, {
      sizes: "(max-width: 700px) 68vw, 26vw",
    });
    card.appendChild(img);

    const label = document.createElement("span");
    label.className = "marquee-label";
    label.innerHTML = `
      <span class="marquee-label-name">${escapeHtml(item.name)}</span>
      <span class="marquee-label-count">${item.count} photos</span>
      <span class="marquee-label-link">Go to album →</span>
    `;
    card.appendChild(label);
    return card;
  };

  grid.innerHTML = "";
  grid.className = "marquee";

  const track = document.createElement("div");
  track.className = "marquee-track";

  covers.forEach((item) => track.appendChild(buildCard(item)));
  covers.forEach((item) => track.appendChild(buildCard(item)));

  grid.appendChild(track);
}

window.Render = {
  renderHero,
  renderCollections,
};

