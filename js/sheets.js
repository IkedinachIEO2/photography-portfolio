// ============================================
// GOOGLE SHEETS DATA LAYER
// ============================================

const SHEET_API_URL =
  "https://script.google.com/macros/s/AKfycbwuUquaWAz4xA0yscEgaowMUP6lYQ0xUICKoHtejp6U9p2jFzTFDaGa-9bondS0s5DucQ/exec";

// --------------------------------------------
// Normalizers
// --------------------------------------------

function normalizeRows(data) {
  if (!Array.isArray(data)) return [];

  return data
    .filter((row) => row && row.image_url)
    .map((row) => ({
      id: String(row.id || "").trim(),
      category: String(row.category || "uncategorized").trim(),
      collection: String(row.collection || row.category || "untitled").trim(),
      image_url: String(row.image_url || "").trim(),
      title: String(row.title || "").trim(),
      caption: String(row.caption || "").trim(),
      alt_text: String(row.alt_text || row.title || "Photograph").trim(),
      sort_order: Number(row.sort_order) || 0,
      visible: !/^no$/i.test(String(row.visible || "yes")),
      featured: /^yes$/i.test(String(row.featured || "no")),
      orientation: String(row.orientation || "portrait").trim().toLowerCase(),
      camera_meta: String(row.camera_meta || "").trim(),
      tags: String(row.tags || "")
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    }))
    .filter((row) => row.visible)
    .sort((a, b) => a.sort_order - b.sort_order);
}

function normalizePackages(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((p) => p && p.name)
    .map((p) => ({
      id: String(p.id || "").trim(),
      tier: String(p.tier || "").trim(),
      name: String(p.name || "").trim(),
      description: String(p.description || "").trim(),
      price: String(p.price || "").trim(),
      price_note: String(p.price_note || "").trim(),
      image_url: String(p.image_url || "").trim(),
      features: Array.isArray(p.features)
        ? p.features
        : String(p.features || "")
          .split("|")
          .map((f) => f.trim())
          .filter(Boolean),
      sort_order: Number(p.sort_order) || 0,
      visible: p.visible !== false && !/^no$/i.test(String(p.visible || "yes")),
      featured: p.featured === true || /^yes$/i.test(String(p.featured || "no")),
    }))
    .filter((p) => p.visible)
    .sort((a, b) => a.sort_order - b.sort_order);
}

function normalizeAddons(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((a) => a && a.name)
    .map((a) => ({
      id: String(a.id || "").trim(),
      name: String(a.name || "").trim(),
      description: String(a.description || "").trim(),
      price: String(a.price || "").trim(),
      image_url: String(a.image_url || "").trim(),
      sort_order: Number(a.sort_order) || 0,
      visible: a.visible !== false && !/^no$/i.test(String(a.visible || "yes")),
    }))
    .filter((a) => a.visible)
    .sort((a, b) => a.sort_order - b.sort_order);
}

function normalizeTerms(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((t) => ({
      sort_order: Number(t.sort_order) || 0,
      title: String(t.title || "").trim(),
      body: String(t.body || "").trim(),
    }))
    .filter((t) => t.title || t.body)
    .sort((a, b) => a.sort_order - b.sort_order);
}

// --------------------------------------------
// Fetchers
// --------------------------------------------

async function loadAll() {
  try {
    const res = await fetch(SHEET_API_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`Sheets fetch failed: ${res.status}`);
    const data = await res.json();

    const rawPhotos = Array.isArray(data) ? data : data.photos || [];
    const photos = normalizeRows(rawPhotos);
    const packages = normalizePackages(data.packages || []);
    const addons = normalizeAddons(data.addons || []);
    const terms = normalizeTerms(data.terms || []);
    const config = data.config || {};
    const reviews = normalizeReviews(data.reviews || []);

    window.SheetsConfig = config;
    window.SheetsPackages = packages;
    window.SheetsAddons = addons;
    window.SheetsTerms = terms;
    window.SheetsReviews = reviews;


    return photos;
  } catch (err) {
    console.error("[sheets.js]", err);
    return [];
  }
}

async function loadPhotos() {
  return loadAll();
}

// --------------------------------------------
// Helpers
// --------------------------------------------

function groupByCategory(photos) {
  return photos.reduce((acc, photo) => {
    const key = photo.category;
    if (!acc[key]) acc[key] = [];
    acc[key].push(photo);
    return acc;
  }, {});
}

function getHeroPhoto(photos) {
  return photos.find((p) => p.featured) || photos[0] || null;
}

function getReviews() {
  return window.SheetsReviews || [];
}

window.Sheets = {
  loadPhotos,
  loadAll,
  groupByCategory,
  getHeroPhoto,
  getReviews,
};

function normalizeReviews(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((r) => r && r.quote)
    .map((r) => ({
      id: String(r.id || "").trim(),
      name: String(r.name || "Anonymous").trim(),
      event: String(r.event || "").trim(),
      quote: String(r.quote || "").trim(),
      rating: Number(r.rating) || 5,
      date: String(r.date || "").trim(),
      visible: r.visible !== false && !/^no$/i.test(String(r.visible || "yes")),
      featured: r.featured === true || /^yes$/i.test(String(r.featured || "no")),
      sort_order: Number(r.sort_order) || 0,
    }))
    .filter((r) => r.visible)
    .sort((a, b) => a.sort_order - b.sort_order)
    .slice(0, 10);
}