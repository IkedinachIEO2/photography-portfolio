// ============================================
// GOOGLE SHEETS DATA LAYER
// Fetches JSON from a Google Apps Script
// Web App endpoint, normalizes rows, and
// exposes a small API for render.js / gallery.js.
// ============================================

// Replace with your deployed Apps Script Web App URL:
// https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
const SHEET_API_URL =
  "https://script.google.com/macros/s/AKfycbwuUquaWAz4xA0yscEgaowMUP6lYQ0xUICKoHtejp6U9p2jFzTFDaGa-9bondS0s5DucQ/exec";

/**
 * Defensive normalizer.
 * The Apps Script already returns clean objects,
 * but this guarantees the same shape even if the
 * endpoint changes or a row is malformed.
 */
function normalizeRows(data) {
  if (!Array.isArray(data)) return [];

  return data
    .filter((row) => row && row.image_url)
    .map((row) => ({
      category: String(row.category || "uncategorized").trim(),
      image_url: String(row.image_url || "").trim(),
      title: String(row.title || "").trim(),
      caption: String(row.caption || "").trim(),
      alt_text: String(row.alt_text || row.title || "Photograph").trim(),
      sort_order: Number(row.sort_order) || 0,
      visible: !/^no$/i.test(String(row.visible || "yes")),
      featured: /^yes$/i.test(String(row.featured || "no")),
    }))
    .filter((row) => row.visible)
    .sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * Fetch + normalize.
 * Returns a Promise resolving to an array of photo objects.
 */
async function loadPhotos() {
  try {
    const res = await fetch(SHEET_API_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`Sheets fetch failed: ${res.status}`);
    const data = await res.json();
    return normalizeRows(data);
  } catch (err) {
    console.error("[sheets.js]", err);
    return [];
  }
}

/**
 * Group photos by category.
 * Returns { categoryName: [photo, ...], ... }
 */
function groupByCategory(photos) {
  return photos.reduce((acc, photo) => {
    const key = photo.category;
    if (!acc[key]) acc[key] = [];
    acc[key].push(photo);
    return acc;
  }, {});
}

/**
 * Get the hero photo (first featured photo, or first photo overall).
 */
function getHeroPhoto(photos) {
  return photos.find((p) => p.featured) || photos[0] || null;
}

// Expose a small global API for render.js / gallery.js / main.js
window.Sheets = {
  loadPhotos,
  groupByCategory,
  getHeroPhoto,
};