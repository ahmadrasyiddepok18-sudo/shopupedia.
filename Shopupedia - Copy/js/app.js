/* ==========================================================
   PIXELKITA STUDIO - JS UTAMA (MASTER DATA & LOGIKA DASAR)
   ========================================================== */

// 1. DATA MASTER PRODUK DIGITAL
// GANTI FOTO PRODUK DI FOLDER assets/images/
const DEFAULT_PRODUCTS = [
  {
    id: 1,
    nama: "Template Instagram UMKM",
    kategori: "Template Digital",
    harga: 50000,
    gambar: "assets/images/template-instagram.jpg",
    deskripsi: "30+ template post & story Instagram siap pakai di Canva/Figma. Cocok buat jualan online dan ningkatin engagement medsos kamu."
  },
  {
    id: 2,
    nama: "Template Poster Promosi",
    kategori: "Template Digital",
    harga: 35000,
    gambar: "assets/images/template-poster.jpg",
    deskripsi: "Template poster promosi diskon, menu, event, dan launching produk. Gampang diedit dan resolusi tinggi siap cetak."
  },
  {
    id: 3,
    nama: "Template Kartu Nama Digital",
    kategori: "Template Digital",
    harga: 40000,
    gambar: "assets/images/kartu-nama.jpg",
    deskripsi: "Desain kartu nama modern lengkap dengan QR Code interaktif buat link medsos dan WhatsApp bisnis."
  },
  {
    id: 4,
    nama: "Paket Template Branding UMKM",
    kategori: "Bundling",
    harga: 150000,
    gambar: "assets/images/branding-kit.jpg",
    deskripsi: "Paket komplit: logo mockups, template feed, story, invoice, serta panduan warna & font biar bisnis keliatan profesional."
  },
  {
    id: 5,
    nama: "Template Katalog Produk",
    kategori: "Template Digital",
    harga: 75000,
    gambar: "assets/images/katalog-produk.jpg",
    deskripsi: "Layout e-katalog PDF & cetak buat majang daftar menu atau etalase produk UMKM kamu secara rapi."
  }
];

// 2. DATA MASTER JASA DESAIN
// GANTI FOTO JASA DI FOLDER assets/images/
const DEFAULT_SERVICES = [
  {
    id: 101,
    nama: "Jasa Desain Logo Bisnis",
    kategori: "Jasa Desain",
    harga: 100000,
    estimasi: "2-3 Hari Kerja",
    gambar: "assets/images/jasa-logo.jpg",
    deskripsi: "Desain logo original khas karakter bisnismu. Dapat 3 alternatif konsep, revisi minor sepuasnya, dan master file (PNG, PDF, Vector)."
  },
  {
    id: 102,
    nama: "Jasa Desain Poster & Banner",
    kategori: "Jasa Desain",
    harga: 75000,
    estimasi: "1-2 Hari Kerja",
    gambar: "assets/images/jasa-poster.jpg",
    deskripsi: "Desain materi promosi cetak atau digital custom sesuai request materi bisnismu."
  },
  {
    id: 103,
    nama: "Jasa Desain Konten Instagram",
    kategori: "Jasa Desain",
    harga: 150000,
    estimasi: "3-4 Hari Kerja",
    gambar: "assets/images/jasa-instagram.jpg",
    deskripsi: "Paket 9 desain microblog/carousel Instagram terpadu untuk feed yang estetik dan rapi."
  },
  {
    id: 104,
    nama: "Jasa Branding UMKM Lengkap",
    kategori: "Jasa Desain",
    harga: 300000,
    estimasi: "5-7 Hari Kerja",
    gambar: "assets/images/jasa-branding.jpg",
    deskripsi: "Solusi identitas visual komplit: Logo, color palette, panduan tipografi, desain kemasan, dan kartu nama."
  }
];

const DEFAULT_VOUCHERS = [
  {
    id: 1,
    code: "WELCOME10",
    nama: "Selamat datang",
    type: "percent",
    value: 10,
    minOrder: 50000,
    active: true,
    keterangan: "Diskon 10% untuk pembelian baru"
  },
  {
    id: 2,
    code: "SAVE20K",
    nama: "Promo loyalitas",
    type: "nominal",
    value: 20000,
    minOrder: 100000,
    active: true,
    keterangan: "Potongan khusus Rp20.000"
  }
];

// 3. INISIALISASI LOCALSTORAGE (DATA DEMO)
function initStorage() {
  if (!localStorage.getItem("pixel_products")) {
    localStorage.setItem("pixel_products", JSON.stringify(DEFAULT_PRODUCTS));
  }
  if (!localStorage.getItem("pixel_services")) {
    localStorage.setItem("pixel_services", JSON.stringify(DEFAULT_SERVICES));
  }
  if (!localStorage.getItem("pixel_cart")) {
    localStorage.setItem("pixel_cart", JSON.stringify([]));
  }
  if (!localStorage.getItem("pixel_expenses")) {
    const demoExpenses = [
      { id: 1, nama: "Langganan Canva Pro", kategori: "Software", nominal: 95000, tanggal: "2026-09-01", keterangan: "Operasional desain" },
      { id: 2, nama: "Iklan IG Ads", kategori: "Iklan", nominal: 150000, tanggal: "2026-09-05", keterangan: "Promosi paket branding" },
      { id: 3, nama: "Paket Internet Kantor", kategori: "Internet", nominal: 250000, tanggal: "2026-09-10", keterangan: "Koneksi bulanan" }
    ];
    localStorage.setItem("pixel_expenses", JSON.stringify(demoExpenses));
  }
  if (!localStorage.getItem("pixel_transactions")) {
    const demoTransactions = [
      {
        id: "PIX-20260920-001",
        pelanggan: "Budi Santoso",
        email: "budi@gmail.com",
        hp: "08123456789",
        alamat: "Tangerang Selatan",
        metode: "QRIS",
        status: "Pembayaran Berhasil",
        tanggal: "2026-09-20 14:30",
        items: [{ id: 1, nama: "Template Instagram UMKM", harga: 50000, qty: 1 }],
        total: 50000
      },
      {
        id: "PIX-20260921-002",
        pelanggan: "Siti Rahma",
        email: "siti@gmail.com",
        hp: "08987654321",
        alamat: "Jakarta Barat",
        metode: "Transfer Bank",
        status: "Menunggu Verifikasi",
        tanggal: "2026-09-21 09:15",
        items: [{ id: 101, nama: "Jasa Desain Logo Bisnis", harga: 100000, qty: 1 }],
        total: 100000
      },
      {
        id: "PIX-20260922-003",
        pelanggan: "Ahmad Fauzi",
        email: "ahmad@gmail.com",
        hp: "08139988776",
        alamat: "Bandung",
        metode: "QRIS",
        status: "Pesanan Diproses",
        tanggal: "2026-09-22 11:00",
        items: [{ id: 4, nama: "Paket Template Branding UMKM", harga: 150000, qty: 1 }],
        total: 150000
      }
    ];
    localStorage.setItem("pixel_transactions", JSON.stringify(demoTransactions));
  }
  if (!localStorage.getItem("pixel_vouchers")) {
    localStorage.setItem("pixel_vouchers", JSON.stringify(DEFAULT_VOUCHERS));
  }
}

// 4. UTILITY FORMAT RUPIAH
function formatRupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  }).format(number);
}

function buatNomorVASimulasi(transactionId) {
  const digits = String(transactionId).replace(/\D/g, "").padStart(11, "0").slice(-11);
  return `88000${digits}`;
}

function escapeHtmlText(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

// 5. UPDATE BADGE KERANJANG DI NAVBAR
function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem("pixel_cart")) || [];
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const badge = document.getElementById("cart-badge");
  const cartLink = badge ? badge.closest(".cart-link") : document.querySelector(".cart-link");

  if (badge) {
    badge.textContent = totalItems;
    badge.classList.remove("is-updated");
  }

  if (cartLink) {
    cartLink.classList.toggle("has-items", totalItems > 0);
    cartLink.setAttribute("aria-label", `Keranjang, ${totalItems} item`);
  }

  if (badge) {
    requestAnimationFrame(() => badge.classList.add("is-updated"));
  }
}

window.addEventListener("storage", (event) => {
  if (event.key === "pixel_cart") {
    updateCartBadge();
  }
});

window.addEventListener("cart:updated", () => {
  updateCartBadge();
});

let cartToastTimeout;

function showCartToast(message) {
  let toast = document.getElementById("cart-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "cart-toast";
    toast.className = "cart-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.append(toast);
  }

  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(cartToastTimeout);
  cartToastTimeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2800);
}

// 6. FUNGSI KERANJANG: TAMBAH ITEM
function addToCart(itemData) {
  let cart = JSON.parse(localStorage.getItem("pixel_cart")) || [];
  const existIndex = cart.findIndex((i) => i.id === itemData.id);

  if (existIndex > -1) {
    cart[existIndex].qty += 1;
  } else {
    cart.push({ ...itemData, qty: 1 });
  }

  localStorage.setItem("pixel_cart", JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent("cart:updated"));
  updateCartBadge();
  showCartToast(`${itemData.nama} ditambahkan ke keranjang.`);
}

// 7. RESET DATA DEMO KE AWAL
function resetDemoData() {
  if (confirm("Reset ulang semua data ke setelan demo default?")) {
    localStorage.removeItem("pixel_products");
    localStorage.removeItem("pixel_services");
    localStorage.removeItem("pixel_cart");
    localStorage.removeItem("pixel_expenses");
    localStorage.removeItem("pixel_transactions");
    localStorage.removeItem("pixel_user");
    initStorage();
    alert("Data berhasil direset!");
    location.reload();
  }
}

// JALANKAN INISIALISASI
initStorage();
const savedTheme = localStorage.getItem("shopupedia_theme");
if (savedTheme === "dark" || savedTheme === "light") {
  document.documentElement.dataset.theme = savedTheme;
}

function initThemeToggle() {
  const actions = document.querySelector(".nav-actions");
  if (!actions || actions.querySelector(".theme-toggle")) return;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "theme-toggle";
  toggle.innerHTML = `
    <svg class="theme-icon theme-icon-sun" aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="3.5" stroke="currentColor" stroke-width="1.6"/>
      <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
    <svg class="theme-icon theme-icon-moon" aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
  const loginLink = actions.querySelector('a[href="login.html"]');
  if (loginLink) {
    actions.insertBefore(toggle, loginLink);
  } else {
    actions.append(toggle);
  }

  const updateToggle = () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    const label = isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap";
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("title", label);
    toggle.setAttribute("aria-pressed", String(isDark));
  };

  toggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("shopupedia_theme", nextTheme);
    updateToggle();
  });

  updateToggle();
}

function initAccountNavigation() {
  const actions = document.querySelector(".nav-actions");
  if (!actions || !actions.querySelector(".nav-login")) return;

  const readCurrentUser = () => {
    const savedUser = localStorage.getItem("pixel_user");
    if (!savedUser) return null;

    try {
      const user = JSON.parse(savedUser);
      return user && (user.role === "customer" || user.role === "admin") ? user : null;
    } catch (error) {
      console.error("Data akun Shopupedia tidak dapat dibaca.", error);
      return null;
    }
  };

  const renderAccountAction = () => {
    const currentAction = actions.querySelector(".nav-login");
    if (!currentAction) return;

    const user = readCurrentUser();
    if (user?.role === "customer") {
      if (!actions.querySelector(".customer-orders-link")) {
        const ordersLink = document.createElement("a");
        ordersLink.href = "pesanan.html";
        ordersLink.className = "btn btn-outline btn-sm customer-orders-link";
        ordersLink.textContent = "Pesanan saya";
        actions.insertBefore(ordersLink, currentAction);
      }

      const logoutButton = document.createElement("button");
      logoutButton.type = "button";
      logoutButton.className = "btn btn-sm nav-login";
      logoutButton.textContent = "Keluar";
      logoutButton.setAttribute("aria-label", "Keluar dari akun Customer");
      logoutButton.title = "Keluar dari akun Customer";
      logoutButton.addEventListener("click", () => {
        localStorage.removeItem("pixel_user");
        renderAccountAction();
      });
      currentAction.replaceWith(logoutButton);
      return;
    }

    if (user?.role === "admin") {
      actions.querySelector(".customer-orders-link")?.remove();
      const dashboardLink = document.createElement("a");
      dashboardLink.href = "dashboard.html";
      dashboardLink.className = "btn btn-sm nav-login";
      dashboardLink.textContent = "Panel admin";
      dashboardLink.setAttribute("aria-label", "Buka panel admin");
      currentAction.replaceWith(dashboardLink);
      return;
    }

    actions.querySelector(".customer-orders-link")?.remove();
    if (currentAction.tagName !== "A" || currentAction.getAttribute("href") !== "login.html") {
      const loginLink = document.createElement("a");
      loginLink.href = "login.html";
      loginLink.className = "btn btn-sm nav-login";
      loginLink.textContent = "Masuk";
      currentAction.replaceWith(loginLink);
    }
  };

  renderAccountAction();
  window.addEventListener("storage", (event) => {
    if (event.key === "pixel_user") renderAccountAction();
  });
}

function setupEditorialReveal() {
  if (
    document.body.classList.contains("home-page") ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) return;

  const targets = document.querySelectorAll(
    ".detail-back-link, .detail-image-wrap, .detail-copy, .checkout-heading, .checkout-cart, .checkout-form-panel, .checkout-summary, .section-header, .card"
  );
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

  targets.forEach((target, index) => {
    target.classList.add("scroll-reveal");
    target.style.setProperty("--reveal-delay", `${Math.min(index, 3) * 75}ms`);
    observer.observe(target);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  initThemeToggle();
  initAccountNavigation();
  window.setTimeout(setupEditorialReveal, 0);
});