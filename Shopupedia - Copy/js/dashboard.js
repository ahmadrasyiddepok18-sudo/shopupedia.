/* ==========================================================
   PIXELKITA STUDIO - JS DASHBOARD ADMIN & KEUANGAN
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  cekAksesAdmin();
  muatStatistik();
  renderTabelVerifikasi();
  renderTabelPengeluaran();
  renderRekapLaporan();
  renderKatalogAdmin();
  renderTabelVoucher();
  setupFormPengeluaran();
  setupFormProdukJasa();
  setupFormVoucher();
  setupCatalogActions();
  setupImagePicker();
  setupReportControls();
  setupTransactionLiveSync();
  setupChartInteraction();
  setupDashboardNavigation();
});

function cekAksesAdmin() {
  const user = JSON.parse(localStorage.getItem("pixel_user"));
  if (!user || user.role !== "admin") {
    alert("Halaman khusus Admin. Silakan login terlebih dahulu!");
    window.location.href = "login.html";
  }
}

function logout() {
  localStorage.removeItem("pixel_user");
  window.location.href = "login.html";
}

let adminToastTimer;

function showAdminToast(message, type = "success") {
  let toast = document.getElementById("admin-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "admin-toast";
    toast.className = "admin-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.append(toast);
  }

  toast.textContent = message;
  toast.dataset.state = type;
  toast.setAttribute("role", type === "error" ? "alert" : "status");
  toast.setAttribute("aria-live", type === "error" ? "assertive" : "polite");
  toast.classList.add("is-visible");
  window.clearTimeout(adminToastTimer);
  adminToastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function setupDashboardNavigation() {
  const nav = document.querySelector(".admin-nav");
  if (!nav) return;

  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const views = [...document.querySelectorAll("[data-admin-view]")];
  const validViews = new Set(links.map((link) => link.hash.slice(1)));
  const title = document.getElementById("admin-view-title");
  const pageTitles = {
    ringkasan: "Ringkasan",
    verifikasi: "Transaksi",
    pengeluaran: "Pengeluaran",
    katalog: "Katalog",
    voucher: "Voucher & Promo",
    laporan: "Laporan"
  };

  const showView = (requestedView) => {
    const view = validViews.has(requestedView) ? requestedView : "ringkasan";
    views.forEach((element) => {
      const isVisible = element.dataset.adminView === view;
      element.classList.toggle("is-view-hidden", !isVisible);
      element.setAttribute("aria-hidden", String(!isVisible));
    });
    links.forEach((link) => {
      const isActive = link.hash.slice(1) === view;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (title) title.textContent = pageTitles[view];
    document.title = `${pageTitles[view]} - Dashboard Admin - Shopupedia`;
    return view;
  };

  nav.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || !nav.contains(link)) return;

    event.preventDefault();
    const view = link.hash.slice(1);
    if (window.location.hash !== `#${view}`) {
      window.history.pushState(null, "", `#${view}`);
    }
    showView(view);
    closeMobileMenu();
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  document.querySelectorAll(".admin-section-action").forEach((action) => {
    action.addEventListener("click", (event) => {
      const target = document.querySelector(action.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "center"
      });
      target.querySelector("input:not([type='hidden']), select, textarea, button")?.focus({ preventScroll: true });
    });
  });

  const syncViewFromHash = () => {
    const requestedView = window.location.hash.slice(1);
    if (validViews.has(requestedView)) showView(requestedView);
  };
  window.addEventListener("popstate", syncViewFromHash);
  window.addEventListener("hashchange", syncViewFromHash);
  showView(window.location.hash.slice(1));

  const search = document.getElementById("admin-global-search");
  const tableSearches = [...document.querySelectorAll("[data-table-search]")];
  const menuToggle = document.querySelector(".admin-menu-toggle");
  const closeMobileMenu = () => {
    document.body.classList.remove("is-admin-nav-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Buka navigasi dashboard");
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("is-admin-nav-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Tutup navigasi dashboard" : "Buka navigasi dashboard");
  });

  document.addEventListener("click", (event) => {
    if (!document.body.classList.contains("is-admin-nav-open")) return;
    if (event.target instanceof Element && !event.target.closest(".admin-sidebar, .admin-menu-toggle")) {
      closeMobileMenu();
    }
  });

  const applyTableSearch = () => {
    const globalQuery = search?.value.trim().toLocaleLowerCase("id") || "";
    document.querySelectorAll(".admin-table-wrapper tbody").forEach((body) => {
      const localQuery = body.closest(".admin-table-wrapper")
        ?.querySelector("[data-table-search]")?.value.trim().toLocaleLowerCase("id") || "";
      body.querySelectorAll("tr").forEach((row) => {
        const content = row.textContent.toLocaleLowerCase("id");
        row.hidden = !content.includes(globalQuery) || !content.includes(localQuery);
      });
    });
  };

  search?.addEventListener("input", applyTableSearch);
  tableSearches.forEach((input) => {
    input.addEventListener("input", applyTableSearch);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        input.value = "";
        applyTableSearch();
      }
    });
  });

  search?.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      search.value = "";
      applyTableSearch();
    }
  });

  document.addEventListener("keydown", (event) => {
    const isTyping = event.target instanceof HTMLElement
      && (event.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName));
    if (event.key === "/" && !isTyping && search) {
      event.preventDefault();
      search.focus();
    }
    if (event.key === "Escape") closeMobileMenu();
  });
}

function muatStatistik() {
  const products = JSON.parse(localStorage.getItem("pixel_products")) || [];
  const services = JSON.parse(localStorage.getItem("pixel_services")) || [];
  const transactions = JSON.parse(localStorage.getItem("pixel_transactions")) || [];
  const expenses = JSON.parse(localStorage.getItem("pixel_expenses")) || [];

  const totalPendapatan = transactions
    .filter(t => t.status === "Pembayaran Berhasil" || t.status === "Selesai")
    .reduce((sum, t) => sum + t.total, 0);

  const totalPengeluaran = expenses.reduce((sum, e) => sum + e.nominal, 0);
  const labaBersih = totalPendapatan - totalPengeluaran;

  const elProduk = document.getElementById("stat-total-produk");
  const elJasa = document.getElementById("stat-total-jasa");
  const elTrx = document.getElementById("stat-total-trx");
  const elPendapatan = document.getElementById("stat-pendapatan");
  const elPengeluaran = document.getElementById("stat-pengeluaran");
  const elLaba = document.getElementById("stat-laba");

  if (elProduk) elProduk.textContent = products.length;
  if (elJasa) elJasa.textContent = services.length;
  if (elTrx) elTrx.textContent = transactions.length;
  if (elPendapatan) elPendapatan.textContent = formatRupiah(totalPendapatan);
  if (elPengeluaran) elPengeluaran.textContent = formatRupiah(totalPengeluaran);
  if (elLaba) {
    elLaba.textContent = formatRupiah(labaBersih);
    elLaba.style.color = labaBersih >= 0 ? "var(--success)" : "var(--danger)";
  }

  renderGrafikKeuangan(totalPendapatan, totalPengeluaran);
}

function renderGrafikKeuangan(pendapatan, pengeluaran) {
  const container = document.getElementById("grafik-keuangan-container");
  if (!container) return;

  const maxVal = Math.max(pendapatan, pengeluaran, 1);
  const persenPendapatan = Math.round((pendapatan / maxVal) * 100);
  const persenPengeluaran = Math.round((pengeluaran / maxVal) * 100);
  const formatChartItem = (label, value, percentage, barClass) => `
    <button
      type="button"
      class="admin-chart-item"
      aria-label="${label}: ${formatRupiah(value)}, ${percentage}% dari nilai tertinggi"
      aria-describedby="tooltip-${barClass}"
      aria-expanded="false"
    >
      <span class="admin-chart-value">${formatRupiah(value)}</span>
      <span class="admin-chart-track" aria-hidden="true">
        <span class="admin-chart-bar ${barClass}" style="--bar-size: ${percentage}%;"></span>
      </span>
      <span class="admin-chart-label">${label}</span>
      <span class="admin-chart-tooltip" id="tooltip-${barClass}" role="tooltip">
        <strong>${label}</strong>
        <span>${formatRupiah(value)}</span>
        <small>${percentage}% dari nilai tertinggi di grafik</small>
      </span>
    </button>
  `;

  container.innerHTML = `
    <div class="admin-chart-bars" role="group" aria-label="Perbandingan pendapatan dan pengeluaran. Pilih batang untuk melihat detail.">
      ${formatChartItem("Pendapatan", pendapatan, persenPendapatan, "admin-chart-bar-income")}
      ${formatChartItem("Pengeluaran", pengeluaran, persenPengeluaran, "admin-chart-bar-expense")}
    </div>
  `;
}

function setupChartInteraction() {
  const chart = document.getElementById("grafik-keuangan-container");
  if (!chart) return;

  const setTooltipOpen = (button, isOpen) => {
    button.setAttribute("aria-expanded", String(isOpen));
    button.classList.toggle("is-active", isOpen);

    const tooltip = button.querySelector(".admin-chart-tooltip");
    if (!tooltip) return;

    if (isOpen) {
      tooltip.style.setProperty("transition", "none", "important");
      tooltip.style.setProperty("opacity", "1", "important");
      tooltip.style.setProperty("transform", "translate(-50%, 0)", "important");
      tooltip.style.setProperty("visibility", "visible", "important");
      return;
    }

    tooltip.style.removeProperty("transition");
    tooltip.style.removeProperty("opacity");
    tooltip.style.removeProperty("transform");
    tooltip.style.removeProperty("visibility");
  };

  chart.addEventListener("click", (event) => {
    const selectedButton = event.target.closest(".admin-chart-item");
    const chartButtons = chart.querySelectorAll(".admin-chart-item");

    chartButtons.forEach((button) => {
      const isActive = button === selectedButton && button.getAttribute("aria-expanded") !== "true";
      setTooltipOpen(button, isActive);
    });
  });

  document.addEventListener("click", (event) => {
    if (chart.contains(event.target)) return;
    chart.querySelectorAll(".admin-chart-item.is-active").forEach((button) => {
      setTooltipOpen(button, false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    chart.querySelectorAll(".admin-chart-item.is-active").forEach((button) => {
      setTooltipOpen(button, false);
    });
  });
}

function renderTabelVerifikasi() {
  const container = document.getElementById("tabel-verifikasi-body");
  if (!container) return;

  const transactions = JSON.parse(localStorage.getItem("pixel_transactions")) || [];
  const pendingCount = transactions.filter((transaction) =>
    transaction.status === "Menunggu Pembayaran" || transaction.status === "Menunggu Verifikasi"
  ).length;
  const pendingCountElement = document.getElementById("admin-pending-count");
  if (pendingCountElement) pendingCountElement.textContent = `${pendingCount} menunggu`;

  if (transactions.length === 0) {
    container.innerHTML = '<tr><td class="admin-empty-row" colspan="6">Belum ada transaksi yang perlu diverifikasi.</td></tr>';
    return;
  }

  container.innerHTML = transactions.map((t) => {
    const statusClass = {
      "Pembayaran Berhasil": "berhasil",
      "Selesai": "selesai",
      "Menunggu Verifikasi": "verifikasi",
      "Menunggu Pembayaran": "menunggu",
      "Pesanan Diproses": "proses",
      "Dibatalkan": "dibatalkan"
    }[t.status] || "menunggu";

    return `
      <tr>
        <td><strong>${t.id}</strong></td>
        <td>${t.pelanggan}</td>
        <td>${t.metode}</td>
        <td><strong>${formatRupiah(t.total)}</strong></td>
        <td><span class="status-pill status-${statusClass}">${t.status}</span></td>
        <td>
          <select onchange="ubahStatusTransaksi('${t.id}', this.value)" class="form-control" style="padding: 0.3rem 0.5rem; width: auto;">
            <option value="Menunggu Pembayaran" ${t.status === "Menunggu Pembayaran" ? "selected" : ""}>Menunggu Pembayaran</option>
            <option value="Menunggu Verifikasi" ${t.status === "Menunggu Verifikasi" ? "selected" : ""}>Menunggu Verifikasi</option>
            <option value="Pembayaran Berhasil" ${t.status === "Pembayaran Berhasil" ? "selected" : ""}>Pembayaran Berhasil</option>
            <option value="Pesanan Diproses" ${t.status === "Pesanan Diproses" ? "selected" : ""}>Pesanan Diproses</option>
            <option value="Selesai" ${t.status === "Selesai" ? "selected" : ""}>Selesai</option>
          </select>
        </td>
      </tr>
    `;
  }).join("");
}

function setupTransactionLiveSync() {
  const updateDashboardTransactions = (isExternalUpdate = false) => {
    renderTabelVerifikasi();
    renderRekapLaporan();
    muatStatistik();

    const syncStatus = document.getElementById("admin-transaction-sync");
    if (!syncStatus) return;
    syncStatus.classList.toggle("is-updated", isExternalUpdate);
    syncStatus.lastChild.textContent = isExternalUpdate
      ? ` Diperbarui ${new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} · ${window.location.host}`
      : ` Live · ${window.location.host}`;
  };

  window.addEventListener("storage", (event) => {
    if (event.key === "pixel_transactions" || event.key === null) {
      updateDashboardTransactions(true);
    }
  });

  window.addEventListener("focus", () => updateDashboardTransactions());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") updateDashboardTransactions();
  });
}

function ubahStatusTransaksi(id, statusBaru) {
  let transactions = JSON.parse(localStorage.getItem("pixel_transactions")) || [];
  const idx = transactions.findIndex(t => t.id === id);
  if (idx > -1) {
    transactions[idx].status = statusBaru;
    localStorage.setItem("pixel_transactions", JSON.stringify(transactions));
    muatStatistik();
    renderTabelVerifikasi();
    renderRekapLaporan();
    showAdminToast(`Status transaksi diperbarui menjadi ${statusBaru}.`);
  }
}

function renderTabelPengeluaran() {
  const container = document.getElementById("tabel-pengeluaran-body");
  if (!container) return;

  const expenses = JSON.parse(localStorage.getItem("pixel_expenses")) || [];

  if (expenses.length === 0) {
    container.innerHTML = '<tr><td class="admin-empty-row" colspan="7">Belum ada catatan pengeluaran.</td></tr>';
    return;
  }

  container.innerHTML = expenses.map((e, index) => `
    <tr>
      <td>${index + 1}</td>
      <td><strong>${e.nama}</strong></td>
      <td><span class="tag">${e.kategori}</span></td>
      <td style="color: var(--danger);">-${formatRupiah(e.nominal)}</td>
      <td>${e.tanggal}</td>
      <td>${e.keterangan || "-"}</td>
      <td>
        <button onclick="hapusPengeluaran(${e.id})" class="btn btn-danger btn-sm">Hapus</button>
      </td>
    </tr>
  `).join("");
}

function setupFormPengeluaran() {
  const form = document.getElementById("form-tambah-pengeluaran");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = document.getElementById("exp-nama").value.trim();
    const kategori = document.getElementById("exp-kategori").value;
    const nominal = parseInt(document.getElementById("exp-nominal").value);
    const tanggal = document.getElementById("exp-tanggal").value;
    const keterangan = document.getElementById("exp-keterangan").value.trim();

    let expenses = JSON.parse(localStorage.getItem("pixel_expenses")) || [];
    expenses.unshift({
      id: Date.now(),
      nama,
      kategori,
      nominal,
      tanggal,
      keterangan
    });

    localStorage.setItem("pixel_expenses", JSON.stringify(expenses));
    form.reset();
    muatStatistik();
    renderTabelPengeluaran();
    showAdminToast("Pengeluaran berhasil dicatat.");
  });
}

function hapusPengeluaran(id) {
  if (confirm("Hapus catatan pengeluaran ini?")) {
    let expenses = JSON.parse(localStorage.getItem("pixel_expenses")) || [];
    expenses = expenses.filter(e => e.id !== id);
    localStorage.setItem("pixel_expenses", JSON.stringify(expenses));
    muatStatistik();
    renderTabelPengeluaran();
    showAdminToast("Catatan pengeluaran berhasil dihapus.");
  }
}

function renderRekapLaporan() {
  const container = document.getElementById("tabel-laporan-body");
  const filterEl = document.getElementById("filter-laporan-status");
  if (!container) return;

  const statusFilter = filterEl ? filterEl.value : "Semua";
  const periodFilter = document.getElementById("filter-laporan-periode")?.value || "semua";
  const startDate = document.getElementById("filter-laporan-mulai")?.value || "";
  const endDate = document.getElementById("filter-laporan-sampai")?.value || "";
  const dateRangeError = document.getElementById("laporan-rentang-error");
  let transactions = JSON.parse(localStorage.getItem("pixel_transactions")) || [];

  if (dateRangeError) dateRangeError.textContent = "";

  if (periodFilter === "rentang" && (!startDate || !endDate || startDate > endDate)) {
    if (dateRangeError) {
      dateRangeError.textContent = !startDate || !endDate
        ? "Pilih tanggal awal dan akhir untuk menampilkan laporan."
        : "Tanggal awal tidak boleh melewati tanggal akhir.";
    }
    container.innerHTML = '<tr><td class="admin-empty-row" colspan="7">Lengkapi rentang tanggal laporan.</td></tr>';
    const reportSummary = document.getElementById("laporan-periode-ringkas");
    if (reportSummary) reportSummary.textContent = "Rentang tanggal belum valid.";
    return;
  }

  if (statusFilter !== "Semua") {
    transactions = transactions.filter((transaction) => transaction.status === statusFilter);
  }

  if (periodFilter === "30hari") {
    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() - 30);
    transactions = transactions.filter((transaction) => {
      const transactionDate = parseTanggalTransaksi(transaction.tanggal);
      return transactionDate && transactionDate >= cutoff && transactionDate <= now;
    });
  } else if (periodFilter === "rentang") {
    transactions = transactions.filter((transaction) => {
      const transactionDate = typeof transaction.tanggal === "string"
        ? transaction.tanggal.slice(0, 10)
        : "";
      return transactionDate >= startDate && transactionDate <= endDate;
    });
  }

  const reportSummary = document.getElementById("laporan-periode-ringkas");
  if (reportSummary) {
    const periodLabel = periodFilter === "30hari"
      ? "30 hari terakhir"
      : periodFilter === "rentang"
        ? `${formatTanggalLaporan(startDate)} – ${formatTanggalLaporan(endDate)}`
        : "Semua waktu";
    const statusLabel = statusFilter === "Semua" ? "Semua status" : statusFilter;
    const total = transactions.reduce((sum, transaction) => sum + (Number(transaction.total) || 0), 0);
    reportSummary.textContent = `${periodLabel} · ${statusLabel} · ${transactions.length} transaksi · Total ${formatRupiah(total)}`;
  }

  if (transactions.length === 0) {
    const emptyMessage = periodFilter === "30hari"
      ? "Tidak ada transaksi dalam 30 hari terakhir dengan status yang dipilih."
      : periodFilter === "rentang"
        ? "Tidak ada transaksi dalam rentang tanggal yang dipilih."
      : statusFilter === "Semua"
        ? "Belum ada laporan penjualan."
        : "Tidak ada transaksi dengan status ini.";
    container.innerHTML = `<tr><td class="admin-empty-row" colspan="7">${emptyMessage}</td></tr>`;
    return;
  }

  container.innerHTML = transactions.map((transaction, index) => {
    const statusClass = transaction.status === "Pembayaran Berhasil"
      ? "berhasil"
      : transaction.status === "Menunggu Verifikasi"
        ? "verifikasi"
        : transaction.status === "Pesanan Diproses"
          ? "proses"
          : transaction.status === "Selesai"
            ? "selesai"
            : "menunggu";
    const items = Array.isArray(transaction.items)
      ? transaction.items.map((item) => `${item.nama} (${item.qty})`).join(", ")
      : "-";

    return `
      <tr>
        <td>${index + 1}</td>
        <td><strong>${transaction.id}</strong></td>
        <td>${transaction.pelanggan}</td>
        <td>${items}</td>
        <td>${formatRupiah(transaction.total)}</td>
        <td><span class="status-pill status-${statusClass}">${transaction.status}</span></td>
        <td>${transaction.tanggal}</td>
      </tr>
    `;
  }).join("");
}

function formatTanggalLaporan(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("id-ID", { dateStyle: "medium" });
}

function parseTanggalTransaksi(value) {
  if (typeof value !== "string") return null;

  const isoDate = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (isoDate) {
    const [, year, month, day, hour = "0", minute = "0", second = "0"] = isoDate;
    const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function setupReportControls() {
  const statusFilter = document.getElementById("filter-laporan-status");
  const periodFilter = document.getElementById("filter-laporan-periode");
  const dateRange = document.getElementById("filter-laporan-rentang");
  const printButton = document.getElementById("cetak-laporan");

  statusFilter?.addEventListener("change", renderRekapLaporan);
  periodFilter?.addEventListener("change", () => {
    if (dateRange) dateRange.hidden = periodFilter.value !== "rentang";
    renderRekapLaporan();
  });
  document.getElementById("filter-laporan-mulai")?.addEventListener("change", renderRekapLaporan);
  document.getElementById("filter-laporan-sampai")?.addEventListener("change", renderRekapLaporan);
  printButton?.addEventListener("click", () => window.print());
}

function renderKatalogAdmin() {
  const container = document.getElementById("tabel-katalog-body");
  if (!container) return;

  const products = JSON.parse(localStorage.getItem("pixel_products")) || [];
  const services = JSON.parse(localStorage.getItem("pixel_services")) || [];
  const items = [
    ...products.map((item) => ({ ...item, tipe: "produk" })),
    ...services.map((item) => ({ ...item, tipe: "jasa" }))
  ];

  if (!items.length) {
    container.innerHTML = '<tr><td class="admin-empty-row" colspan="4">Belum ada produk atau jasa di katalog.</td></tr>';
    return;
  }

  container.innerHTML = items.map((item) => `
    <tr>
      <td><strong>${escapeHtmlText(item.nama)}</strong><small class="admin-catalog-category">${escapeHtmlText(item.kategori)}</small></td>
      <td>${item.tipe === "produk" ? "Produk digital" : "Jasa desain"}</td>
      <td>${formatRupiah(item.harga)}</td>
      <td class="admin-catalog-actions">
        <button type="button" class="btn btn-outline btn-sm" data-catalog-action="edit" data-item-id="${item.id}" data-item-type="${item.tipe}">Edit</button>
        <button type="button" class="btn btn-danger btn-sm" data-catalog-action="delete" data-item-id="${item.id}" data-item-type="${item.tipe}">Hapus</button>
      </td>
    </tr>
  `).join("");
}

function renderTabelVoucher() {
  const container = document.getElementById("tabel-voucher-body");
  if (!container) return;

  const vouchers = JSON.parse(localStorage.getItem("pixel_vouchers")) || [];
  if (!vouchers.length) {
    container.innerHTML = '<tr><td class="admin-empty-row" colspan="5">Belum ada voucher yang aktif.</td></tr>';
    return;
  }

  container.innerHTML = vouchers.map((voucher) => {
    const diskon = voucher.type === "percent"
      ? `${voucher.value}%`
      : formatRupiah(voucher.value);

    return `
      <tr>
        <td><strong>${escapeHtmlText(voucher.code)}</strong><small class="admin-catalog-category">${escapeHtmlText(voucher.nama || "Promo")}</small></td>
        <td>${diskon}</td>
        <td>${voucher.minOrder ? formatRupiah(voucher.minOrder) : "Tidak ada"}</td>
        <td><span class="status-pill ${voucher.active ? "status-berhasil" : "status-nonaktif"}">${voucher.active ? "Aktif" : "Nonaktif"}</span></td>
        <td class="admin-catalog-actions">
          <button type="button" class="btn btn-outline btn-sm" data-voucher-action="edit" data-voucher-id="${voucher.id}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm" data-voucher-action="delete" data-voucher-id="${voucher.id}">Hapus</button>
        </td>
      </tr>
    `;
  }).join("");
}

function setupCatalogActions() {
  const container = document.getElementById("tabel-katalog-body");
  const cancelButton = document.getElementById("cancel-edit-item");
  if (!container) return;

  container.addEventListener("click", (event) => {
    const button = event.target.closest("[data-catalog-action]");
    if (!button) return;

    const id = Number(button.dataset.itemId);
    const type = button.dataset.itemType;
    const storageKey = type === "produk" ? "pixel_products" : "pixel_services";
    const items = JSON.parse(localStorage.getItem(storageKey)) || [];
    const item = items.find((entry) => entry.id === id);
    if (!item) {
      renderKatalogAdmin();
      return;
    }

    if (button.dataset.catalogAction === "edit") {
      mulaiEditItem(item, type);
      return;
    }

    if (!confirm(`Hapus "${item.nama}" dari katalog? Detail pada transaksi lama tetap tersimpan.`)) return;
    if (document.getElementById("item-edit-id").value === String(id)) resetFormKatalog();
    localStorage.setItem(storageKey, JSON.stringify(items.filter((entry) => entry.id !== id)));
    renderKatalogAdmin();
    muatStatistik();
    showAdminToast("Item katalog berhasil dihapus.");
  });

  cancelButton?.addEventListener("click", resetFormKatalog);

  const voucherTable = document.getElementById("tabel-voucher-body");
  voucherTable?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-voucher-action]");
    if (!button) return;

    const vouchers = JSON.parse(localStorage.getItem("pixel_vouchers")) || [];
    const voucher = vouchers.find((entry) => entry.id === Number(button.dataset.voucherId));
    if (!voucher) return;

    if (button.dataset.voucherAction === "edit") {
      mulaiEditVoucher(voucher);
      return;
    }

    if (!confirm(`Hapus voucher "${voucher.code}"?`)) return;
    localStorage.setItem("pixel_vouchers", JSON.stringify(vouchers.filter((entry) => entry.id !== voucher.id)));
    renderTabelVoucher();
    showAdminToast("Voucher berhasil dihapus.");
  });
}

function mulaiEditItem(item, type) {
  const form = document.getElementById("form-tambah-item");
  form.dataset.originalType = type;
  document.getElementById("item-edit-id").value = String(item.id);
  document.getElementById("item-tipe").value = type;
  document.getElementById("item-nama").value = item.nama;
  document.getElementById("item-kategori").value = item.kategori;
  document.getElementById("item-harga").value = String(item.harga);
  document.getElementById("item-estimasi").value = item.estimasi || "";
  document.getElementById("item-deskripsi").value = item.deskripsi;
  const imageInput = document.getElementById("item-gambar");
  imageInput.dataset.imageData = "";
  imageInput.value = item.gambar && !item.gambar.startsWith("data:image/") ? item.gambar : "";
  updateImagePreview(item.gambar || "");
  document.getElementById("catalog-form-title").textContent = `Edit ${item.nama}`;
  document.getElementById("save-catalog-item").textContent = "Simpan perubahan";
  document.getElementById("cancel-edit-item").hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetFormKatalog() {
  const form = document.getElementById("form-tambah-item");
  if (!form) return;
  form.reset();
  delete form.dataset.originalType;
  document.getElementById("item-edit-id").value = "";
  document.getElementById("catalog-form-title").textContent = "Informasi item baru";
  document.getElementById("save-catalog-item").textContent = "Tambahkan ke katalog";
  document.getElementById("cancel-edit-item").hidden = true;
  updateImagePreview("");
  const imageFeedback = document.getElementById("item-image-feedback");
  if (imageFeedback) {
    imageFeedback.textContent = "";
    imageFeedback.dataset.state = "";
  }
}

function setupFormVoucher() {
  const form = document.getElementById("form-voucher");
  if (!form) return;

  const voucherType = document.getElementById("voucher-jenis");
  const voucherValue = document.getElementById("voucher-nilai");
  const voucherValueGroup = voucherValue?.closest(".form-group");
  const updateVoucherUnit = () => {
    if (voucherValueGroup && voucherType) {
      const unit = voucherType.value === "percent" ? "%" : "Rp";
      voucherValueGroup.querySelector(".admin-input-unit").textContent = unit;
    }
  };
  voucherType?.addEventListener("change", updateVoucherUnit);
  updateVoucherUnit();

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const code = document.getElementById("voucher-kode").value.trim().toUpperCase();
    const nama = document.getElementById("voucher-nama").value.trim();
    const type = document.getElementById("voucher-jenis").value;
    const value = Number(document.getElementById("voucher-nilai").value);
    const minOrder = Number(document.getElementById("voucher-min-order").value || 0);
    const keterangan = document.getElementById("voucher-keterangan").value.trim();
    const active = document.getElementById("voucher-aktif").value === "true";
    const editId = Number(document.getElementById("voucher-edit-id").value || 0);

    if (!code || !value || value <= 0) {
      showAdminToast("Kode voucher dan nilai diskon harus diisi dengan benar.", "error");
      return;
    }

    const vouchers = JSON.parse(localStorage.getItem("pixel_vouchers")) || [];
    const duplicate = vouchers.find((voucher) => voucher.code.toUpperCase() === code && voucher.id !== editId);
    if (duplicate) {
      showAdminToast("Kode voucher sudah digunakan. Gunakan kode lain.", "error");
      return;
    }

    const newVoucher = {
      id: editId || Date.now(),
      code,
      nama: nama || code,
      type,
      value,
      minOrder,
      active,
      keterangan: keterangan || (type === "percent" ? `Diskon ${value}%` : `Potongan ${formatRupiah(value)}`)
    };

    if (editId) {
      const updated = vouchers.map((voucher) => voucher.id === editId ? newVoucher : voucher);
      localStorage.setItem("pixel_vouchers", JSON.stringify(updated));
      showAdminToast("Voucher berhasil diperbarui.");
    } else {
      vouchers.push(newVoucher);
      localStorage.setItem("pixel_vouchers", JSON.stringify(vouchers));
      showAdminToast("Voucher berhasil disimpan.");
    }

    form.reset();
    document.getElementById("voucher-edit-id").value = "";
    document.getElementById("cancel-edit-voucher").hidden = true;
    document.getElementById("voucher-form-title").textContent = "Tambah voucher baru";
    document.getElementById("save-voucher").textContent = "Simpan voucher";
    renderTabelVoucher();
  });

  document.getElementById("cancel-edit-voucher")?.addEventListener("click", () => {
    form.reset();
    document.getElementById("voucher-edit-id").value = "";
    document.getElementById("cancel-edit-voucher").hidden = true;
    document.getElementById("voucher-form-title").textContent = "Tambah voucher baru";
    document.getElementById("save-voucher").textContent = "Simpan voucher";
  });
}

function mulaiEditVoucher(voucher) {
  const form = document.getElementById("form-voucher");
  if (!form) return;

  document.getElementById("voucher-edit-id").value = String(voucher.id);
  document.getElementById("voucher-kode").value = voucher.code;
  document.getElementById("voucher-nama").value = voucher.nama || "";
  document.getElementById("voucher-jenis").value = voucher.type;
  document.getElementById("voucher-nilai").value = String(voucher.value);
  document.getElementById("voucher-min-order").value = String(voucher.minOrder || 0);
  document.getElementById("voucher-keterangan").value = voucher.keterangan || "";
  document.getElementById("voucher-aktif").value = String(Boolean(voucher.active));
  document.getElementById("voucher-form-title").textContent = `Edit voucher ${voucher.code}`;
  document.getElementById("save-voucher").textContent = "Perbarui voucher";
  document.getElementById("cancel-edit-voucher").hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function setupFormProdukJasa() {
  const form = document.getElementById("form-tambah-item");
  if (!form) return;

  const imageUrlInput = document.getElementById("item-gambar");
  const imageFileInput = document.getElementById("item-gambar-file");
  const imageFeedback = document.getElementById("item-image-feedback");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const tipe = document.getElementById("item-tipe").value;
    const nama = document.getElementById("item-nama").value.trim();
    const kategori = document.getElementById("item-kategori").value.trim();
    const harga = parseInt(document.getElementById("item-harga").value);
    const gambar = imageUrlInput.dataset.imageData || imageUrlInput.value.trim() || "assets/images/default.jpg";
    const deskripsi = document.getElementById("item-deskripsi").value.trim();
    const editId = Number(document.getElementById("item-edit-id").value);
    const originalType = form.dataset.originalType || tipe;

    try {
      if (editId) {
        const oldStorageKey = originalType === "produk" ? "pixel_products" : "pixel_services";
        const newStorageKey = tipe === "produk" ? "pixel_products" : "pixel_services";
        const oldItems = JSON.parse(localStorage.getItem(oldStorageKey)) || [];
        const oldItem = oldItems.find((item) => item.id === editId);
        if (!oldItem) throw new Error("Item katalog yang akan diedit tidak ditemukan.");

        const updatedItem = {
          id: editId,
          nama,
          kategori,
          harga,
          gambar: imageUrlInput.dataset.imageData || (imageUrlInput.value.trim() || oldItem.gambar),
          deskripsi
        };
        if (tipe === "jasa") updatedItem.estimasi = document.getElementById("item-estimasi").value.trim() || "2-3 Hari";

        if (oldStorageKey === newStorageKey) {
          localStorage.setItem(oldStorageKey, JSON.stringify(oldItems.map((item) => item.id === editId ? updatedItem : item)));
        } else {
          const newItems = JSON.parse(localStorage.getItem(newStorageKey)) || [];
          localStorage.setItem(newStorageKey, JSON.stringify([...newItems, updatedItem]));
          localStorage.setItem(oldStorageKey, JSON.stringify(oldItems.filter((item) => item.id !== editId)));
        }
      } else {
        const storageKey = tipe === "produk" ? "pixel_products" : "pixel_services";
        const items = JSON.parse(localStorage.getItem(storageKey)) || [];
        const newItem = { id: Date.now(), nama, kategori, harga, gambar, deskripsi };
        if (tipe === "jasa") newItem.estimasi = document.getElementById("item-estimasi").value.trim() || "2-3 Hari";
        items.push(newItem);
        localStorage.setItem(storageKey, JSON.stringify(items));
      }
    } catch (error) {
      console.error("Item katalog tidak dapat disimpan.", error);
      if (imageFeedback) {
        imageFeedback.textContent = error.message.includes("tidak ditemukan")
          ? "Item sudah tidak tersedia di katalog. Muat ulang daftar lalu coba lagi."
          : "Item tidak dapat disimpan. Penyimpanan browser mungkin penuh; pilih foto yang lebih kecil lalu coba lagi.";
        imageFeedback.dataset.state = "error";
      }
      return;
    }

    const wasEditing = Boolean(editId);
    resetFormKatalog();
    if (imageFeedback) {
      imageFeedback.textContent = "";
      imageFeedback.dataset.state = "";
    }
    muatStatistik();
    renderKatalogAdmin();
    showAdminToast(wasEditing ? "Perubahan item berhasil disimpan." : "Item berhasil ditambahkan ke katalog!");
  });

}

function setupImagePicker() {
  const dropzone = document.getElementById("item-image-dropzone");
  const imageUrlInput = document.getElementById("item-gambar");
  const imageFileInput = document.getElementById("item-gambar-file");
  const imageFeedback = document.getElementById("item-image-feedback");
  if (!dropzone || !imageUrlInput || !imageFileInput) return;

  const setFeedback = (message, state = "") => {
    if (!imageFeedback) return;
    imageFeedback.textContent = message;
    imageFeedback.dataset.state = state;
  };

  const loadImageFile = async (file) => {
    if (!file.type.startsWith("image/")) {
      setFeedback("Pilih file gambar seperti JPG, PNG, atau WebP.", "error");
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      setFeedback("Ukuran foto maksimal 12 MB. Pilih gambar yang lebih kecil.", "error");
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);
      const maxDimension = 1000;
      const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Browser tidak dapat menyiapkan pratinjau foto.");

      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();

      let imageData = canvas.toDataURL("image/webp", 0.8);
      if (!imageData.startsWith("data:image/webp")) {
        imageData = canvas.toDataURL("image/jpeg", 0.8);
      }

      imageUrlInput.value = "";
      imageUrlInput.dataset.imageData = imageData;
      updateImagePreview(imageData);
      setFeedback("Foto siap digunakan dan sudah diperkecil agar lebih ringan.", "success");
    } catch (error) {
      console.error("Foto katalog tidak dapat diproses.", error);
      setFeedback("Foto tidak dapat dibaca oleh browser. Coba simpan sebagai JPG, PNG, atau WebP lalu unggah kembali.", "error");
    }
  };

  imageFileInput.addEventListener("change", () => {
    const [file] = imageFileInput.files || [];
    if (file) loadImageFile(file);
  });

  imageUrlInput.addEventListener("input", () => {
    imageUrlInput.dataset.imageData = "";
    updateImagePreview(imageUrlInput.value.trim());
    setFeedback("");
  });

  dropzone.addEventListener("paste", (event) => {
    const clipboardItems = [...(event.clipboardData?.items || [])];
    const imageItem = clipboardItems.find((item) => item.type.startsWith("image/"));
    const imageFile = imageItem?.getAsFile();
    if (imageFile) {
      event.preventDefault();
      loadImageFile(imageFile);
    }
  });

  const form = document.getElementById("form-tambah-item");
  form?.addEventListener("reset", () => {
    imageUrlInput.dataset.imageData = "";
    imageFileInput.value = "";
  });
}

function updateImagePreview(source) {
  const image = document.getElementById("item-image-preview-img");
  const placeholder = document.getElementById("item-image-placeholder");
  if (!image || !placeholder) return;

  if (!source) {
    image.removeAttribute("src");
    image.hidden = true;
    placeholder.hidden = false;
    return;
  }

  image.onerror = () => {
    image.hidden = true;
    placeholder.hidden = false;
    placeholder.textContent = "Foto belum dapat dimuat. Periksa URL atau pilih file gambar.";
  };
  image.onload = () => {
    image.hidden = false;
    placeholder.hidden = true;
    placeholder.textContent = "Pratinjau foto akan muncul di sini";
  };
  image.src = source;
}