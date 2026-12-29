// ============================================
// COLLECTION — one album / series page
// Reads ?name=<collection>, filters photos,
// renders a header + grid.
// ============================================

(async function initCollection() {
  const root = document.getElementById("collection");
  if (!root) return;

  if (!window.Sheets) {
    root.innerHTML = '<p class="empty">Data layer not loaded.</p>';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const name = params.get("name");

  const photos = await window.Sheets.loadPhotos();

  if (!photos.length) {
    root.innerHTML = '<p class="empty">No work published yet.</p>';
    return;
  }

  const inCollection = photos.filter(
    (p) => (p.collection || "").toLowerCase() === (name || "").toLowerCase()
  );

  if (!inCollection.length) {
    root.innerHTML = `
      <div class="project-empty">
        <p class="empty">That collection could not be found.</p>
        <a href="work.html" class="btn btn-ghost">Back to work</a>
      </div>
    `;
    return;
  }

  document.title = `${name} — Ikedinachi Okpara`;

  const category = inCollection[0].category;

  root.innerHTML = `
    <header class="collection-head">
      <p class="hero-kicker" data-reveal>${category}</p>
      <h1 class="section-title" data-reveal>${name}</h1>
      <p class="section-sub" data-reveal>${inCollection.length} photographs</p>
    </header>
    <div class="gallery-grid" id="collection-grid"></div>
  `;

  const grid = root.querySelector("#collection-grid");
  grid.innerHTML = "";

  inCollection.forEach((photo) => {
    const card = document.createElement("button");
    card.className = "gallery-card";
    card.type = "button";
    card.setAttribute("data-reveal", "");
    card.setAttribute("aria-label", `Open ${photo.title || "photograph"}`);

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

    card.addEventListener("click", () => window.Gallery.openLightbox(photo, inCollection));
    grid.appendChild(card);
  });

  const revealEls = root.querySelectorAll("[data-reveal]");
  if (window.Main && typeof window.Main.observeReveal === "function") {
    window.Main.observeReveal(revealEls);
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();