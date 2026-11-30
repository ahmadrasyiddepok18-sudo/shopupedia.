/* ==========================================================
   PIXELKITA STUDIO - JS PRODUK, DETAIL & BELI LANGSUNG
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  renderKatalog();
  renderHalamanDetail();
});

// 1. RENDER KATALOG PRODUK & JASA
function renderKatalog(filters = { query: "", category: "", sort: "recommended" }) {
  const containerProduk = document.getElementById("produk-grid");
  const containerJasa = document.getElementById("jasa-grid");

  // Render Produk Digital
  if (containerProduk) {
    const products = JSON.parse(localStorage.getItem("pixel_products")) || [];
    const filteredProducts = filterCatalogItems(products, filters);
    containerProduk.innerHTML = filteredProducts.length ? filteredProducts.map(p => `
      <div class="card card-clickable" onclick="bukaDetail(${p.id}, 'produk')">
      <div class="card-image-wrap">
        <img 
          src="${p.gambar}" 
          alt="${p.nama}" 
          class="card-img" 
          onerror="this.src='https://placehold.co/600x400/2563eb/ffffff?text=${encodeURIComponent(p.nama)}'"
        >
      </div>
        <div class="card-body">
          <span class="tag">${p.kategori}</span>
          <h3 class="card-title">${p.nama}</h3>
          <p class="card-desc">${p.deskripsi}</p>
          <div class="card-footer" onclick="event.stopPropagation()">
            <span class="price">${formatRupiah(p.harga)}</span>
            <div class="card-actions">
              <button onclick="tambahItem(${p.id}, 'produk')" class="btn btn-outline btn-sm icon-button" title="Tambah ke Keranjang" aria-label="Tambah ${p.nama} ke keranjang"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L20.5 8H6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19" r="1" fill="currentColor"/><circle cx="17" cy="19" r="1" fill="currentColor"/></svg></button>
              <button onclick="beliLangsung(${p.id}, 'produk')" class="btn btn-primary btn-sm card-buy">Beli Langsung</button>
            </div>
          </div>
        </div>
      </div>
    `).join("") : catalogEmptyState();
    updateCatalogCount("produk-count", filteredProducts.length, "produk");
  }

  // Render Jasa Desain
  if (containerJasa) {
    const services = JSON.parse(localStorage.getItem("pixel_services")) || [];
    const filteredServices = filterCatalogItems(services, filters);
    containerJasa.innerHTML = filteredServices.length ? filteredServices.map(s => `
      <div class="card card-clickable" onclick="bukaDetail(${s.id}, 'jasa')">
      <div class="card-image-wrap">
        <img 
          src="${s.gambar}" 
          alt="${s.nama}" 
          class="card-img" 
          onerror="this.src='https://placehold.co/600x400/0f172a/ffffff?text=${encodeURIComponent(s.nama)}'"
        >
      </div>
        <div class="card-body">
          <span class="tag" style="background:#fef3c7; color:#b45309;">${s.kategori}</span>
          <h3 class="card-title">${s.nama}</h3>
          <p class="card-desc">${s.deskripsi}</p>
          <div style="margin-bottom: 0.8rem; color: var(--text-muted);">
            Estimasi: <strong>${s.estimasi}</strong>
          </div>
          <div class="card-footer" onclick="event.stopPropagation()">
            <div>
              <div style=" color: var(--text-muted);">Mulai dari</div>
              <span class="price">${formatRupiah(s.harga)}</span>
            </div>
            <div class="card-actions">
              <button onclick="tambahItem(${s.id}, 'jasa')" class="btn btn-outline btn-sm icon-button" title="Tambah ke Keranjang" aria-label="Tambah ${s.nama} ke keranjang"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L20.5 8H6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19" r="1" fill="currentColor"/><circle cx="17" cy="19" r="1" fill="currentColor"/></svg></button>
              <button onclick="beliLangsung(${s.id}, 'jasa')" class="btn btn-primary btn-sm card-buy">Pesan Langsung</button>
            </div>
          </div>
        </div>
      </div>
    `).join("") : catalogEmptyState();
    updateCatalogCount("jasa-count", filteredServices.length, "jasa");
  }
}

function filterCatalogItems(items, { query, category, sort }) {
  const filtered = items.filter((item) => {
    const matchesQuery = !query || `${item.nama} ${item.kategori} ${item.deskripsi}`.toLocaleLowerCase("id").includes(query);
    const matchesCategory = !category || item.kategori === category;
    return matchesQuery && matchesCategory;
  });

  if (sort === "price-asc") filtered.sort((a, b) => a.harga - b.harga);
  if (sort === "price-desc") filtered.sort((a, b) => b.harga - a.harga);
  if (sort === "name") filtered.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  return filtered;
}

function updateCatalogCount(elementId, count, type) {
  const countElement = document.getElementById(elementId);
  if (countElement) countElement.textContent = `${count} ${type} ditemukan`;
}

function catalogEmptyState() {
  return `
    <div class="catalog-empty">
      <strong>Belum ada yang cocok.</strong>
      <span>Coba kata kunci atau kategori lain.</span>
    </div>
  `;
}

// 2. NAVIGASI DETAIL SAAT KARTU DIKLIK
function bukaDetail(id, type) {
  window.location.href = `detail.html?id=${id}&type=${type}`;
}

// 3. FUNGSI BELI LANGSUNG KE CHECKOUT
function beliLangsung(id, type) {
  let list = type === "produk"
    ? (JSON.parse(localStorage.getItem("pixel_products")) || [])
    : (JSON.parse(localStorage.getItem("pixel_services")) || []);

  const target = list.find(item => item.id === id);
  if (!target) return;

  sessionStorage.setItem("pixel_checkout_direct_items", JSON.stringify([{ ...target, qty: 1 }]));
  window.location.href = "checkout.html?langsung=1";
}

// 4. TAMBAH KE KERANJANG BIASA
function tambahItem(id, type) {
  let list = type === "produk"
    ? (JSON.parse(localStorage.getItem("pixel_products")) || [])
    : (JSON.parse(localStorage.getItem("pixel_services")) || []);

  const target = list.find(item => item.id === id);
  if (target) {
    addToCart(target);
  }
}

// 5. RENDER DETAIL PRODUK + TOMBOL KEMBALI
function renderHalamanDetail() {
  const detailContainer = document.getElementById("detail-content");
  if (!detailContainer) return;

  const urlParams = new URLSearchParams(window.location.search);
  const id = parseInt(urlParams.get("id"));
  const type = urlParams.get("type");

  let list = type === "jasa"
    ? (JSON.parse(localStorage.getItem("pixel_services")) || [])
    : (JSON.parse(localStorage.getItem("pixel_products")) || []);

  const item = list.find(x => x.id === id);

  if (!item) {
    detailContainer.innerHTML = `
      <div style="text-align: center; padding: 3rem 0;">
        <h2>Item tidak ditemukan</h2>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Produk atau jasa yang kamu cari mungkin telah dihapus.</p>
        <a href="produk.html" class="btn btn-primary">← Kembali ke Katalog</a>
      </div>
    `;
    return;
  }

  detailContainer.innerHTML = `
    <a href="produk.html" class="detail-back-link">← Kembali ke katalog</a>
    <article class="detail-layout">
      <div class="detail-image-wrap">
        <img class="detail-image" src="${item.gambar}" alt="${item.nama}">
        <span class="detail-image-caption">SHOPUPEDIA STUDIO <span>·</span> ${item.kategori}</span>
      </div>
      <div class="detail-copy">
        <p class="eyebrow">${item.kategori}</p>
        <h1>${item.nama}</h1>
        <p class="detail-price">${formatRupiah(item.harga)}</p>
        <div class="detail-story-panel">
          <h2>Dirancang untuk kebutuhan bisnismu.</h2>
          <p>${item.deskripsi}</p>
          ${item.estimasi ? `<p class="detail-estimate"><strong>Estimasi pengerjaan</strong><span>${item.estimasi}</span></p>` : ""}
        </div>
        <div class="detail-actions">
          <button onclick="tambahItem(${item.id}, '${type}')" class="btn btn-outline">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L20.5 8H6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19" r="1" fill="currentColor"/><circle cx="17" cy="19" r="1" fill="currentColor"/></svg>
            Masukkan keranjang
          </button>
          <button onclick="beliLangsung(${item.id}, '${type}')" class="btn btn-primary">
            Beli sekarang
          </button>
        </div>
        <p class="detail-assurance">Pembayaran fleksibel <span aria-hidden="true">·</span> File digital atau layanan personal</p>
      </div>
    </article>
  `;
}