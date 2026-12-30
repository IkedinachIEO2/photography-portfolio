// ============================================
// PACKAGES — renders packages, add-ons, terms
// ============================================

(async function initPackages() {
  const listEl = document.getElementById("packages-list");
  const addonsEl = document.getElementById("addons-grid");
  const termsEl = document.getElementById("terms-list");
  if (!listEl) return;
  if (!window.Sheets) return;

  await window.Sheets.loadAll();

  renderPackages(window.SheetsPackages || [], listEl);
  renderAddons(window.SheetsAddons || [], addonsEl);
  renderTerms(window.SheetsTerms || [], termsEl);
})();

function renderPackages(packages, container) {
  if (!packages.length) {
    container.innerHTML = '<p class="empty">Packages coming soon.</p>';
    return;
  }

  container.innerHTML = "";

  packages.forEach((pkg, i) => {
    const article = document.createElement("article");
    article.className = "package-row" + (i % 2 ? " package-row--alt" : "");
    article.setAttribute("data-reveal", "");

    const media = document.createElement("div");
    media.className = "package-media";
    if (pkg.image_url) {
      const img = document.createElement("img");
      img.src = pkg.image_url;
      img.alt = pkg.name;
      img.loading = "lazy";
      img.decoding = "async";
      media.appendChild(img);
    }
    article.appendChild(media);

    const body = document.createElement("div");
    body.className = "package-body";

    const bookHref = `contact.html?package=${encodeURIComponent(pkg.id || pkg.name)}`;

    body.innerHTML = `
      ${pkg.tier ? `<p class="package-tier">${escapeHtml(pkg.tier)}</p>` : ""}
      <p class="package-name">${escapeHtml(pkg.name)}</p>
      <p class="package-desc">${escapeHtml(pkg.description)}</p>
      <p class="package-price">${escapeHtml(pkg.price)}</p>
      ${pkg.price_note ? `<p class="package-note">${escapeHtml(pkg.price_note)}</p>` : ""}
      <ul class="package-list">
        ${pkg.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
      </ul>
      <div class="package-actions">
        <a href="${bookHref}" class="btn btn-solid">Book this package</a>
        <a href="contact.html" class="btn btn-ghost">Ask a question</a>
      </div>
    `;

    article.appendChild(body);
    container.appendChild(article);
  });

  observeNew(container);
}

function renderAddons(addons, container) {
  if (!container) return;

  if (!addons.length) {
    container.innerHTML = '<p class="empty">Add-ons coming soon.</p>';
    return;
  }

  container.innerHTML = "";

  addons.forEach((a) => {
    const card = document.createElement("article");
    card.className = "addon-card";
    card.setAttribute("data-reveal", "");

    const media = document.createElement("div");
    media.className = "addon-media";
    if (a.image_url) {
      const img = document.createElement("img");
      img.src = a.image_url;
      img.alt = a.name;
      img.loading = "lazy";
      img.decoding = "async";
      media.appendChild(img);
    }
    card.appendChild(media);

    const body = document.createElement("div");
    body.className = "addon-body";
    body.innerHTML = `
      <p class="addon-name">${escapeHtml(a.name)}</p>
      <p class="addon-desc">${escapeHtml(a.description)}</p>
      <p class="addon-price">${escapeHtml(a.price)}</p>
    `;
    card.appendChild(body);

    container.appendChild(card);
  });

  observeNew(container);
}

function renderTerms(terms, container) {
  if (!container) return;

  if (!terms.length) {
    container.innerHTML = '<p class="empty">Terms coming soon.</p>';
    return;
  }

  container.innerHTML = "";

  terms.forEach((t) => {
    const item = document.createElement("div");
    item.className = "term-item";
    item.setAttribute("data-reveal", "");
    item.innerHTML = `
      <h3 class="term-title">${escapeHtml(t.title)}</h3>
      <p class="term-body">${escapeHtml(t.body)}</p>
    `;
    container.appendChild(item);
  });

  observeNew(container);
}

function observeNew(container) {
  const els = container.querySelectorAll("[data-reveal]");
  if (window.Main && typeof window.Main.observeReveal === "function") {
    window.Main.observeReveal(els);
  } else {
    els.forEach((el) => el.classList.add("is-visible"));
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}