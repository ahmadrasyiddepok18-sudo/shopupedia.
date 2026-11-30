document.addEventListener("DOMContentLoaded", renderPesananBelumSelesai);

function renderPesananBelumSelesai() {
  const container = document.getElementById("customer-orders-list");
  if (!container) return;

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("pixel_user") || "null");
  } catch (error) {
    console.error("Data akun Shopupedia tidak dapat dibaca.", error);
  }

  if (!user || user.role !== "customer") {
    container.innerHTML = `
      <section class="customer-orders-empty">
        <h2>Masuk ke akun Customer</h2>
        <p>Masuk untuk melihat dan melanjutkan pesanan yang belum selesai.</p>
        <a href="login.html" class="btn btn-primary">Masuk</a>
      </section>
    `;
    return;
  }

  const transactions = JSON.parse(localStorage.getItem("pixel_transactions")) || [];
  const pendingTransactions = transactions.filter((transaction) => {
    const isPending = !["Pembayaran Berhasil", "Pesanan Diproses", "Selesai"].includes(transaction.status);
    const belongsToAccount = !transaction.akunPelanggan || transaction.akunPelanggan === user.username;
    return isPending && belongsToAccount;
  });

  if (!pendingTransactions.length) {
    container.innerHTML = `
      <section class="customer-orders-empty">
        <h2>Tidak ada pembayaran tertunda</h2>
        <p>Pesanan baru akan muncul di sini sampai pembayaran selesai.</p>
        <a href="produk.html" class="btn btn-primary">Jelajahi katalog</a>
      </section>
    `;
    return;
  }

  container.innerHTML = `
    <p class="customer-orders-count">${pendingTransactions.length} pesanan menunggu pembayaran atau verifikasi</p>
    <div class="customer-order-list">
      ${pendingTransactions.map((transaction) => {
        const items = Array.isArray(transaction.items)
          ? transaction.items.map((item) => `${escapeHtmlText(item.nama)} × ${item.qty}`).join(", ")
          : "Detail item tidak tersedia";
        return `
          <article class="customer-order-card">
            <div class="customer-order-header">
              <div>
                <p class="eyebrow">PESANAN ${escapeHtmlText(transaction.id)}</p>
                <h2>${escapeHtmlText(transaction.pelanggan)}</h2>
              </div>
              <span class="status-pill status-${transaction.status === "Menunggu Pembayaran" ? "menunggu" : "verifikasi"}">${escapeHtmlText(transaction.status)}</span>
            </div>
            <p class="customer-order-items">${items}</p>
            <div class="customer-order-meta">
              <span>${escapeHtmlText(transaction.metode)}</span>
              <span>${escapeHtmlText(transaction.tanggal)}</span>
              <strong>${formatRupiah(transaction.total)}</strong>
            </div>
            <div class="customer-order-actions">
              <a href="pembayaran.html?id=${encodeURIComponent(transaction.id)}" class="btn btn-primary">Lanjutkan pembayaran</a>
              <a href="transaksi.html?id=${encodeURIComponent(transaction.id)}" class="btn btn-outline">Lihat invoice</a>
            </div>
          </article>
        `;
      }).join("")}
    </div>
  `;
}
