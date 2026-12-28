// ============================================
// PROJECT — single work detail page
// Reads ?id=<title> from the URL, finds the
// matching photo in Sheets, renders it with
// caption + prev/next navigation.
// ============================================

(async function initProject() {
  const root = document.getElementById("project");
  if (!root) return; // not on project.html

  if (!window.Sheets) {
    root.innerHTML = '<p class="empty">Data layer not loaded.</p>';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  const photos = await window.Sheets.loadPhotos();

  if (!photos.length) {
    root.innerHTML = '<p class="empty">No work published yet.</p>';
    return;
  }

  const index = photos.findIndex(
    (p) => (p.title || "").toLowerCase() === (id || "").toLowerCase()
  );

  if (index === -1) {
    root.innerHTML = `
      <div class="project-empty">
        <p class="empty">That work could not be found.</p>
        <a href="work.html" class="btn btn-ghost">Back to work</a>
      </div>
    `;
    return;
  }

  const photo = photos[index];
  const prev = photos[index - 1] || null;
  const next = photos[index + 1] || null;

  document.title = `${photo.title || "Project"} — Ikedinachi Okpara`;

  root.innerHTML = "";

  // ---- Header / meta ----
  const head = document.createElement("div");
  head.className = "project-head";
  head.innerHTML = `
    <p class="hero-kicker" data-reveal>${photo.category}</p>
    <h1 class="project-title" data-reveal>${photo.title || "Untitled"}</h1>
  `;
  root.appendChild(head);

  // ---- Large image ----
  const figure = document.createElement("figure");
  figure.className = "project-figure";
  figure.setAttribute("data-reveal", "");

  const img = document.createElement("img");
  img.src = photo.image_url;
  img.alt = photo.alt_text || photo.title || "Photograph";
  img.loading = "eager";
  img.decoding = "async";
  figure.appendChild(img);

  if (photo.caption) {
    const figcap = document.createElement("figcaption");
    figcap.className = "project-caption";
    figcap.textContent = photo.caption;
    figure.appendChild(figcap);
  }
  root.appendChild(figure);

  // ---- Prev / next nav ----
  const nav = document.createElement("nav");
  nav.className = "project-nav";
  nav.setAttribute("aria-label", "Project navigation");

  const prevLink = document.createElement("a");
  prevLink.className = "project-nav-link";
  if (prev) {
    prevLink.href = `project.html?id=${encodeURIComponent(prev.title || "")}`;
    prevLink.innerHTML = `<span class="project-nav-dir">← Previous</span><span class="project-nav-title">${prev.title || "Untitled"}</span>`;
  } else {
    prevLink.classList.add("is-disabled");
    prevLink.innerHTML = `<span class="project-nav-dir">← Previous</span><span class="project-nav-title">—</span>`;
  }

  const nextLink = document.createElement("a");
  nextLink.className = "project-nav-link project-nav-link--next";
  if (next) {
    nextLink.href = `project.html?id=${encodeURIComponent(next.title || "")}`;
    nextLink.innerHTML = `<span class="project-nav-dir">Next →</span><span class="project-nav-title">${next.title || "Untitled"}</span>`;
  } else {
    nextLink.classList.add("is-disabled");
    nextLink.innerHTML = `<span class="project-nav-dir">Next →</span><span class="project-nav-title">—</span>`;
  }

  nav.appendChild(prevLink);
  nav.appendChild(nextLink);
  root.appendChild(nav);

  // Reveal the newly injected elements
  const revealEls = root.querySelectorAll("[data-reveal]");
  if (window.Main && typeof window.Main.observeReveal === "function") {
    window.Main.observeReveal(revealEls);
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();