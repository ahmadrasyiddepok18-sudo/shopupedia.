/* ==========================================================
   PIXELKITA STUDIO - JS BUKTI TRANSAKSI (INVOICE)
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  renderHalamanTransaksi();
});

function renderHalamanTransaksi() {
  const container = document.getElementById("transaksi-detail-container");
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const idTrx = urlParams.get("id");

  const transactions = JSON.parse(localStorage.getItem("pixel_transactions")) || [];
  const trx = transactions.find(t => t.id === idTrx);

  if (!trx) {
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem 0;">
        <h2>Transaksi Tidak Ditemukan</h2>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Nomor transaksi tidak valid atau belum tersimpan.</p>
        <a href="index.html" class="btn btn-primary">Kembali ke Beranda</a>
      </div>
    `;
    return;
  }

  if (trx.metode === "Transfer Bank" && !trx.nomorVA) {
    trx.nomorVA = buatNomorVASimulasi(trx.id);
    localStorage.setItem("pixel_transactions", JSON.stringify(transactions));
  }

  let statusClass = "status-menunggu";
  if (trx.status === "Menunggu Verifikasi") statusClass = "status-verifikasi";
  if (trx.status === "Pembayaran Berhasil") statusClass = "status-berhasil";
  if (trx.status === "Pesanan Diproses") statusClass = "status-proses";
  if (trx.status === "Selesai") statusClass = "status-selesai";
  if (trx.status === "Dibatalkan") statusClass = "status-dibatalkan";

  const instruksiBayar = trx.metode === "QRIS"
    ? `
      <div class="invoice-qris-card">
        <h4>Scan QRIS Shopupedia</h4>
        <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=PIXELKITA-${trx.id}" alt="QRIS">
        <p class="invoice-wallets">Mendukung GoPay, OVO, Dana, ShopeePay, & BCA/Mandiri Mobile.</p>
        <div class="payment-demo-notice" role="note"><strong>Mode simulasi</strong><p>QRIS ini hanya contoh dan belum dapat menerima pembayaran sungguhan. Status pembayaran tidak berubah otomatis.</p></div>
      </div>
    `
    : `
      <div class="invoice-va-card">
        <h4>Virtual Account (Simulasi)</h4>
        <p>Nomor VA untuk transaksi ini:</p>
        <div class="invoice-va-number">
          <strong>${trx.nomorVA.replace(/(\d{4})(?=\d)/g, "$1 ")}</strong>
          <button type="button" class="btn btn-outline invoice-copy-button" data-copy-value="${trx.nomorVA}">Salin</button>
        </div>
        <p class="payment-demo-notice">Nomor ini hanya untuk simulasi dan belum dapat menerima transfer sungguhan.</p>
      </div>
    `

  const subtotal = trx.items.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const diskon = Math.max(0, subtotal - trx.total);

  container.innerHTML = `
    <article class="invoice-card">
      <div class="invoice-header">
        <div>
          <h1>Invoice Pembayaran</h1>
          <span class="invoice-number">${trx.id}</span>
          <div class="invoice-date">Waktu Transaksi: ${trx.tanggal}</div>
        </div>
        <div class="invoice-status">
          <div>Status Pembayaran:</div>
          <span class="status-pill ${statusClass}">${trx.status}</span>
        </div>
      </div>

      <div class="invoice-information">
        <section class="invoice-info-group">
          <h2>Informasi Pemesan:</h2>
          <div class="invoice-info-grid">
            <div><span>Nama</span><strong>${trx.pelanggan}</strong></div>
            <div><span>Email</span><strong>${trx.email}</strong></div>
            <div><span>No. HP</span><strong>${trx.hp}</strong></div>
          </div>
        </section>
        <section class="invoice-info-group">
          <h2>Metode &amp; Detail:</h2>
          <div class="invoice-info-grid">
            <div><span>Metode Bayar</span><strong>${trx.metode}</strong></div>
            <div><span>Alamat</span><strong>${trx.alamat || "-"}</strong></div>
            <div><span>Catatan</span><strong>${trx.catatan || "-"}</strong></div>
          </div>
        </section>
      </div>

      <section class="invoice-items">
        <h2>Item Yang Dipesan:</h2>
        <div class="table-wrapper invoice-table-wrapper">
          <table class="invoice-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Harga</th>
                <th>Qty</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${trx.items.map(item => `
                <tr>
                  <td data-label="Item"><strong>${item.nama}</strong></td>
                  <td data-label="Harga">${formatRupiah(item.harga)}</td>
                  <td data-label="Qty">${item.qty}</td>
                  <td data-label="Subtotal"><strong>${formatRupiah(item.harga * item.qty)}</strong></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <div class="invoice-totals">
        <div><span>Subtotal</span><strong>${formatRupiah(subtotal)}</strong></div>
        ${diskon > 0 ? `<div class="invoice-discount"><span>Diskon</span><strong>−${formatRupiah(diskon)}</strong></div>` : ""}
        <div class="invoice-grand-total"><span>Total Tagihan:</span><strong>${formatRupiah(trx.total)}</strong></div>
        </div>

      ${instruksiBayar}

      <div class="transaction-actions">
        <button onclick="window.print()" class="btn btn-outline"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>Cetak Bukti Transaksi</button>
        <a href="produk.html" class="btn btn-primary">Lanjut Belanja<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
      </div>
    </article>
  `;

  const copyButton = container.querySelector(".invoice-copy-button");
  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(trx.nomorVA);
        copyButton.textContent = "Tersalin";
      } catch (error) {
        console.error("Nomor VA tidak dapat disalin.", error);
        copyButton.textContent = "Salin manual";
      }
    });
  }

  const changePaymentButton = ["Menunggu Pembayaran", "Menunggu Verifikasi"].includes(trx.status)
    ? `<a href="checkout.html?ubahMetode=${encodeURIComponent(trx.id)}" class="btn btn-outline">Ganti metode</a>`
    : "";
  const invoiceActions = container.querySelector(".transaction-actions");
  if (invoiceActions) invoiceActions.insertAdjacentHTML("afterbegin", changePaymentButton);
}