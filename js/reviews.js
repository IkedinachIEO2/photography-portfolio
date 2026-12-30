// ============================================
// REVIEWS — render grid + submit new reviews
// ============================================

const REVIEWS_SCRIPT_URL =
  "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec";

(async function initReviews() {
  const grid = document.getElementById("reviews-grid");
  if (!grid || !window.Sheets) return;

  await window.Sheets.loadAll();
  renderReviewCards(window.SheetsReviews || [], grid);
})();

function renderReviewCards(reviews, container) {
  if (!reviews.length) {
    container.innerHTML = '<p class="empty">No reviews yet.</p>';
    return;
  }

  container.innerHTML = "";

  reviews.forEach((r) => {
    const card = document.createElement("article");
    card.className = "review-card";
    card.setAttribute("data-reveal", "");

    const stars = "★".repeat(Math.max(1, Math.min(5, r.rating)));
    const faded = "☆".repeat(5 - Math.max(1, Math.min(5, r.rating)));

    card.innerHTML = `
      <p class="review-stars" aria-label="${r.rating} out of 5">${stars}<span class="review-stars-empty">${faded}</span></p>
      <p class="review-quote">“${escapeHtml(r.quote)}”</p>
      <footer class="review-attr">
        — ${escapeHtml(r.name)}${r.event ? ` · ${escapeHtml(r.event)}` : ""}
      </footer>
    `;
    container.appendChild(card);
  });

  const els = container.querySelectorAll("[data-reveal]");
  if (window.Main && typeof window.Main.observeReveal === "function") {
    window.Main.observeReveal(els);
  } else {
    els.forEach((el) => el.classList.add("is-visible"));
  }
}

// Submit form
(function initReviewForm() {
  const form = document.getElementById("review-form");
  if (!form) return;

  const statusEl = document.getElementById("review-status");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (statusEl) statusEl.textContent = "Sending…";

    const payload = {
      type: "review",
      name: form.name.value.trim(),
      event: form.event.value.trim(),
      rating: Number(form.rating.value) || 5,
      quote: form.quote.value.trim(),
      website: form.website ? form.website.value.trim() : "",
    };

    if (payload.website) {
      if (statusEl) statusEl.textContent = "Thank you — your review has been submitted.";
      form.reset();
      return;
    }

    try {
      const res = await fetch(REVIEWS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (result.ok) {
        if (statusEl) statusEl.textContent = "Thank you — your review has been submitted for approval.";
        form.reset();
      } else {
        if (statusEl) statusEl.textContent = "Something went wrong. Please try again.";
        console.error("[reviews]", result.error);
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = "Network error. Please try again.";
      console.error("[reviews]", err);
    }
  });
})();

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ============================================
// HOME TESTIMONIALS — top 2 visible reviews
// ============================================
async function initHomeReviews() {
  const container = document.getElementById("testimonials-inner");
  if (!container) return; // not on homepage

  if (!window.Sheets) return;

  await window.Sheets.loadAll();

  const all = window.SheetsReviews || [];
  const top2 = all.slice(0, 2);

  if (!top2.length) {
    // Keep the section hidden if there are no reviews yet
    const section = document.getElementById("home-testimonials");
    if (section) section.style.display = "none";
    return;
  }

  container.innerHTML = "";

  top2.forEach((r) => {
    const quote = document.createElement("blockquote");
    quote.className = "testimonial";
    quote.setAttribute("data-reveal", "");

    const stars = "★".repeat(Math.max(1, Math.min(5, r.rating)));
    const faded = "☆".repeat(5 - Math.max(1, Math.min(5, r.rating)));

    quote.innerHTML = `
      <p class="testimonial-quote">“${escapeHtml(r.quote)}”</p>
      <footer class="testimonial-attr">
        — ${escapeHtml(r.name)}${r.event ? ` · ${escapeHtml(r.event)}` : ""}
      </footer>
    `;
    container.appendChild(quote);
  });

  const els = container.querySelectorAll("[data-reveal]");
  if (window.Main && typeof window.Main.observeReveal === "function") {
    window.Main.observeReveal(els);
  } else {
    els.forEach((el) => el.classList.add("is-visible"));
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHomeReviews);
} else {
  initHomeReviews();
}