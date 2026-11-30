document.addEventListener("DOMContentLoaded", renderInstruksiPembayaran);

function renderInstruksiPembayaran() {
  const container = document.getElementById("payment-instructions");
  if (!container) return;

  const invoiceId = new URLSearchParams(window.location.search).get("id");
  const transactions = JSON.parse(localStorage.getItem("pixel_transactions")) || [];
  const transaction = transactions.find((item) => item.id === invoiceId);

  const isBankTransfer = transaction?.metode === "Transfer Bank";
  const isQris = transaction?.metode === "QRIS";
  const canChangeMethod = ["Menunggu Pembayaran", "Menunggu Verifikasi"].includes(transaction?.status);
  if (!transaction || (!isBankTransfer && !isQris)) {
    container.innerHTML = `
      <section class="payment-instruction-card">
        <p class="eyebrow">Instruksi pembayaran</p>
        <h1>Instruksi pembayaran tidak ditemukan.</h1>
        <p>Silakan periksa kembali transaksi atau pilih metode pembayaran dari halaman pesanan.</p>
        <a href="pesanan.html" class="btn btn-primary">Buka pesanan saya</a>
        <a href="produk.html" class="btn btn-outline">Kembali ke katalog</a>
      </section>
    `;
    return;
  }

  if (isBankTransfer && !transaction.nomorVA) {
    transaction.nomorVA = buatNomorVASimulasi(transaction.id);
    localStorage.setItem("pixel_transactions", JSON.stringify(transactions));
  }

  const nomorVA = isBankTransfer ? transaction.nomorVA : "";
  const nomorVAFormat = nomorVA.replace(/(\d{4})(?=\d)/g, "$1 ");
  const paymentDetails = isBankTransfer
    ? `
      <div class="payment-va-card">
        <div class="payment-va-bank">
          <span class="payment-bank-mark" aria-hidden="true">VA</span>
          <span><strong>Virtual Account Shopupedia</strong><small>Transfer bank · BCA / Mandiri</small></span>
        </div>
        <p class="payment-va-label">Nomor Virtual Account</p>
        <div class="payment-va-number">
          <strong>${nomorVAFormat}</strong>
          <button type="button" class="btn btn-outline payment-copy-button" data-copy-value="${nomorVA}">Salin</button>
        </div>
        <p class="payment-va-owner">Atas nama <strong>Shopupedia Studio</strong></p>
        <div class="payment-va-total">
          <span>Total yang harus dibayar</span>
          <strong>${formatRupiah(transaction.total)}</strong>
        </div>
      </div>
      <div class="payment-demo-notice" role="note">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M12 8v4m0 4h.01M10.3 3.9 2.7 17.1A2 2 0 0 0 4.4 20h15.2a2 2 0 0 0 1.7-2.9L13.7 3.9a2 2 0 0 0-3.4 0Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <strong>Mode simulasi</strong>
        <p>Website ini belum terhubung ke bank atau payment gateway. Nomor VA ini hanya contoh dan belum dapat menerima transfer sungguhan. Status pembayaran tidak berubah otomatis.</p>
      </div>
    `
    : `
      <div class="payment-qris-card">
        <h2>Scan QRIS Shopupedia</h2>
        <img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=PIXELKITA-${encodeURIComponent(transaction.id)}" alt="QRIS simulasi untuk transaksi ${transaction.id}">
        <p class="payment-qris-total"><span>Total tagihan</span><strong>${formatRupiah(transaction.total)}</strong></p>
      </div>
      <div class="payment-demo-notice" role="note">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M12 8v4m0 4h.01M10.3 3.9 2.7 17.1A2 2 0 0 0 4.4 20h15.2a2 2 0 0 0 1.7-2.9L13.7 3.9a2 2 0 0 0-3.4 0Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <strong>Mode simulasi</strong>
        <p>QRIS ini hanya contoh dan belum dapat menerima pembayaran sungguhan. Status pembayaran tidak berubah otomatis.</p>
      </div>
    `;
  const paymentSteps = isBankTransfer
    ? `<ol>
        <li>Salin nomor VA dan nominal sebagai contoh instruksi pembayaran.</li>
        <li>Pilih “Lanjut ke invoice” untuk melihat invoice. Tombol ini tidak mengonfirmasi pembayaran.</li>
      </ol>`
    : `<ol>
        <li>Pindai QRIS simulasi untuk melihat tampilan instruksi.</li>
        <li>Jika ingin mengganti metode, pilih “Ganti metode pembayaran” sebelum menuju invoice.</li>
      </ol>`;

  container.innerHTML = `
    <div class="payment-progress" aria-label="Tahap pembayaran">
      <span class="is-current" aria-current="step">Pembayaran</span>
      <span>Invoice</span>
    </div>
    <section class="payment-instruction-card" aria-labelledby="payment-title">
      <p class="eyebrow">${isBankTransfer ? "Transfer bank" : "QRIS"}</p>
      <h1 id="payment-title">Selesaikan pembayaranmu.</h1>
      <p class="payment-intro">Periksa detail pembayaran pesanan <strong>${transaction.id}</strong>.</p>
      <div class="payment-order-summary" aria-label="Ringkasan pesanan">
        <div><span>ID Pesanan</span><strong>${transaction.id}</strong></div>
        <div><span>Total</span><strong>${formatRupiah(transaction.total)}</strong></div>
      </div>

      ${paymentDetails}

      <div class="payment-steps">
        <h2>Cara melanjutkan</h2>
        ${paymentSteps}
      </div>

      <div class="payment-actions">
        ${canChangeMethod ? `<a href="checkout.html?ubahMetode=${encodeURIComponent(transaction.id)}" class="btn btn-outline">Ganti metode pembayaran</a>` : ""}
        <a href="transaksi.html?id=${encodeURIComponent(transaction.id)}" class="btn btn-primary">Lanjut ke invoice<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
      </div>
      <p class="payment-copy-feedback" role="status" aria-live="polite"></p>
    </section>
  `;

  container.querySelector(".payment-copy-button")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const feedback = container.querySelector(".payment-copy-feedback");

    try {
      await navigator.clipboard.writeText(nomorVA);
      button.textContent = "Tersalin";
      if (feedback) feedback.textContent = "Nomor VA berhasil disalin.";
    } catch (error) {
      console.error("Nomor VA tidak dapat disalin.", error);
      if (feedback) feedback.textContent = "Nomor VA belum dapat disalin. Silakan blok dan salin nomornya secara manual.";
    }
  });
}
