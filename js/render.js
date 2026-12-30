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
  grid.classList.add("marquee");

  const track = document.createElement("div");
  track.className = "marquee-track";

  // Duplicate covers so the loop is seamless
  covers.forEach((item) => track.appendChild(buildCard(item)));
  covers.forEach((item) => track.appendChild(buildCard(item)));

  grid.appendChild(track);

  // Start the auto-scroll + drag/wheel controller
  initMarquee(grid, track);
}
window.Render = {
  renderHero,
  renderCollections,
};

// ============================================
// MARQUEE — auto-scroll + drag + wheel
// ============================================
// ============================================
// MARQUEE — auto-scroll + drag + wheel
// ============================================
// ============================================
// MARQUEE — auto-scroll + drag + wheel
// Clicks on cards are preserved.
// ============================================
function initMarquee(container, track) {
  if (!container || !track) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const BASE_SPEED = 0.5;
  const DRAG_MULTIPLIER = 1.2;
  const WHEEL_MULTIPLIER = 1.5;
  const DRAG_THRESHOLD = 6; // px before a gesture counts as a drag

  let offset = 0;
  let isDragging = false;
  let dragStarted = false;
  let startX = 0;
  let startOffset = 0;
  let pointerId = null;
  let boost = 0;
  let lastTime = performance.now();
  let halfWidth = 0;
  let rafId = null;

  function measure() {
    halfWidth = track.scrollWidth / 2;
  }
  measure();
  window.addEventListener("resize", measure);
  track.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", measure, { once: true });
  });

  function normalize() {
    if (!halfWidth) return;
    if (offset <= -halfWidth) offset += halfWidth;
    if (offset > 0) offset -= halfWidth;
  }

  function tick(now) {
    const dt = Math.min(now - lastTime, 50) / 16.67;
    lastTime = now;

    if (!isDragging && !reduceMotion) {
      const currentSpeed = BASE_SPEED + boost;
      offset -= currentSpeed * dt;
      if (boost !== 0) {
        boost *= Math.pow(0.92, dt);
        if (Math.abs(boost) < 0.02) boost = 0;
      }
      normalize();
    }

    track.style.transform = `translateX(${offset}px)`;
    rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);

  // ---------- Pointer: click-safe drag ----------
  container.addEventListener("pointerdown", (e) => {
    // Only primary button for mouse; allow touch/pen
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointerId = e.pointerId;
    startX = e.clientX;
    startOffset = offset;
    dragStarted = false;
    // Do NOT setPointerCapture yet — wait until movement exceeds threshold
  });

  container.addEventListener("pointermove", (e) => {
    if (e.pointerId !== pointerId) return;

    if (!dragStarted) {
      const dx = e.clientX - startX;
      if (Math.abs(dx) < DRAG_THRESHOLD) return; // still a potential click
      dragStarted = true;
      isDragging = true;
      container.classList.add("is-dragging");
      try { container.setPointerCapture(e.pointerId); } catch (_) { }
    }

    const dx = e.clientX - startX;
    offset = startOffset + dx * DRAG_MULTIPLIER;
    normalize();
    track.style.transform = `translateX(${offset}px)`;
  });

  function endPointer(e) {
    if (e.pointerId !== pointerId) return;
    if (isDragging) {
      try { container.releasePointerCapture(e.pointerId); } catch (_) { }
    }
    isDragging = false;
    dragStarted = false;
    pointerId = null;
    container.classList.remove("is-dragging");
  }
  container.addEventListener("pointerup", endPointer);
  container.addEventListener("pointercancel", endPointer);

  // Suppress the click only if a drag actually happened
  container.addEventListener(
    "click",
    (e) => {
      if (dragStarted) {
        e.preventDefault();
        e.stopPropagation();
        dragStarted = false;
      }
    },
    true // capture phase so it runs before the <a> navigates
  );

  // ---------- Wheel / trackpad ----------
  container.addEventListener(
    "wheel",
    (e) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta === 0) return;
      e.preventDefault();
      offset -= delta * WHEEL_MULTIPLIER;
      normalize();
      track.style.transform = `translateX(${offset}px)`;
      boost = Math.max(-4, Math.min(4, -delta * 0.05));
    },
    { passive: false }
  );
}