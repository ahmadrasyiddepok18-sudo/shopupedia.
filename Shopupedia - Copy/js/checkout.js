/* ==========================================================
   PIXELKITA STUDIO - JS CHECKOUT & KERANJANG
   ========================================================== */

let paymentEditTransaction = null;

function isDirectCheckout() {
  return new URLSearchParams(window.location.search).get("langsung") === "1";
}

function getCheckoutItems() {
  if (paymentEditTransaction) return paymentEditTransaction.items || [];

  const storageKey = isDirectCheckout()
    ? "pixel_checkout_direct_items"
    : "pixel_cart";
  return JSON.parse(
    (isDirectCheckout() ? sessionStorage : localStorage).getItem(storageKey) || "[]"
  ) || [];
}

document.addEventListener("DOMContentLoaded", () => {
  initializePaymentMethodEdit();
  initializeDirectCheckout();
  renderKeranjang();
  setupCheckoutForm();
});

function initializePaymentMethodEdit() {
  const transactionId = new URLSearchParams(window.location.search).get("ubahMetode");
  if (!transactionId) return;

  const transactions = JSON.parse(localStorage.getItem("pixel_transactions")) || [];
  paymentEditTransaction = transactions.find((item) => item.id === transactionId);
  if (!paymentEditTransaction || !["Menunggu Pembayaran", "Menunggu Verifikasi"].includes(paymentEditTransaction.status)) {
    alert("Pesanan ini sudah tidak dapat mengganti metode pembayaran.");
    window.location.href = "pesanan.html";
    return;
  }

  document.getElementById("checkout-title").textContent = "Pilih metode pembayaran.";
  document.getElementById("checkout-description").textContent = "Pesanan tetap sama; metode pembayaran akan diperbarui tanpa membuat transaksi baru.";
  document.getElementById("cart-heading").textContent = "Item pesanan";
  document.querySelector(".checkout-form-panel h2").textContent = "Metode pembayaran";
  document.getElementById("checkout-edit-notice").hidden = false;
  document.getElementById("checkout-edit-notice").textContent = `Mengubah metode untuk pesanan ${paymentEditTransaction.id}.`;
  document.body.classList.add("is-payment-method-edit");
  const currentStep = document.querySelector('.checkout-stepper [aria-current="step"]');
  currentStep?.removeAttribute("aria-current");
  document.querySelector('.checkout-stepper [data-step="3"]')?.setAttribute("aria-current", "step");
  document.getElementById("checkout-submit-label").textContent = "Simpan metode pembayaran";
  document.querySelector("#btn-submit-order-mobile span").textContent = "Simpan metode pembayaran";

  ["cust-nama", "cust-email", "cust-hp", "cust-alamat", "cust-catatan"].forEach((id) => {
    const input = document.getElementById(id);
    input.closest(".form-group").hidden = true;
    input.disabled = true;
  });

  const selectedPayment = document.querySelector(`input[name="metode_bayar"][value="${paymentEditTransaction.metode}"]`);
  if (selectedPayment) selectedPayment.checked = true;
}

function initializeDirectCheckout() {
  if (!isDirectCheckout() || paymentEditTransaction) return;

  const cartHeading = document.getElementById("cart-heading");
  if (cartHeading) cartHeading.textContent = "Item yang dibeli";

  const sectionEyebrow = document.querySelector(".checkout-cart .checkout-panel-heading .eyebrow");
  if (sectionEyebrow) sectionEyebrow.textContent = "Pilihan langsung";
}

function getSelectedVoucher(subtotal = 0) {
  const selectedCode = sessionStorage.getItem("pixel_checkout_voucher");
  if (!selectedCode) return null;

  const vouchers = JSON.parse(localStorage.getItem("pixel_vouchers")) || [];
  const voucher = vouchers.find((item) => item.code === selectedCode && item.active);
  if (!voucher) return null;
  if (Number(voucher.minOrder || 0) > 0 && subtotal < Number(voucher.minOrder)) return null;
  return voucher;
}

function calculateVoucherDiscount(subtotal) {
  const voucher = getSelectedVoucher(subtotal);
  if (!voucher) return 0;

  if (voucher.type === "percent") {
    return Math.round((subtotal * Number(voucher.value)) / 100);
  }

  return Math.min(Number(voucher.value || 0), subtotal);
}

function renderKeranjang() {
  const container = document.getElementById("cart-items-container");
  const subtotalEl = document.getElementById("cart-subtotal");
  const totalEl = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("btn-submit-order");
  const checkoutMobileBtn = document.getElementById("btn-submit-order-mobile");
  const summaryItems = document.getElementById("checkout-summary-items");
  const voucherStatusEl = document.getElementById("voucher-status");
  const voucherDiscountEl = document.getElementById("voucher-discount");
  const voucherClearBtn = document.getElementById("voucher-clear-btn");
  const voucherInput = document.getElementById("voucher-code-input");
  const voucherAvailableEl = document.getElementById("voucher-available");

  if (!container) return;

  const cart = getCheckoutItems();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="checkout-empty-state">
        <p>Keranjang belanja kamu masih kosong. Yuk pilih produk atau jasa dulu!</p>
        <a href="produk.html" class="btn btn-primary checkout-empty-link">Belanja sekarang</a>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = formatRupiah(0);
    if (totalEl) totalEl.textContent = formatRupiah(0);
    if (voucherDiscountEl) voucherDiscountEl.textContent = "-Rp 0";
    if (voucherStatusEl) voucherStatusEl.textContent = "Belum ada voucher yang dipilih.";
    if (voucherClearBtn) voucherClearBtn.hidden = true;
    if (checkoutBtn) checkoutBtn.disabled = true;
    if (checkoutMobileBtn) checkoutMobileBtn.disabled = true;
    if (summaryItems) summaryItems.replaceChildren();
    const mobileTotal = document.getElementById("checkout-mobile-total");
    if (mobileTotal) mobileTotal.textContent = formatRupiah(0);
    return;
  }

  if (checkoutBtn) checkoutBtn.disabled = false;
  if (checkoutMobileBtn) checkoutMobileBtn.disabled = false;

  let grandTotal = 0;

  container.innerHTML = cart.map((item, index) => {
    const itemSubtotal = item.harga * item.qty;
    grandTotal += itemSubtotal;
    const image = getCheckoutImage(item.gambar);
    const category = item.kategori ? escapeHtmlText(item.kategori) : "";
    return `
      <article class="checkout-item-card" style="--item-order:${index}">
        <div class="checkout-item-thumb">
          ${image
            ? `<img src="${image}" alt="" loading="lazy" onerror="this.parentElement.classList.add('is-empty');this.remove()">`
            : `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="17" height="17" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="m5 17 5-5 3 3 2-2 4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
        </div>
        <div class="checkout-item-info">
          <h3>${escapeHtmlText(item.nama)}</h3>
          <p>${category}</p>
          <span class="checkout-item-unit">${formatRupiah(item.harga)} / item</span>
        </div>
        <div class="checkout-item-controls">
          ${paymentEditTransaction
            ? `<span class="checkout-item-fixed-qty">${item.qty} item</span>`
            : `<div class="checkout-quantity-stepper" aria-label="Jumlah ${escapeHtmlText(item.nama)}">
                <button type="button" onclick="ubahQty(${index}, -1)" aria-label="Kurangi jumlah ${escapeHtmlText(item.nama)}">−</button>
                <span class="checkout-quantity">${item.qty}</span>
                <button type="button" onclick="ubahQty(${index}, 1)" aria-label="Tambah jumlah ${escapeHtmlText(item.nama)}">+</button>
              </div>`}
          <strong class="checkout-subtotal">${formatRupiah(itemSubtotal)}</strong>
        </div>
        ${paymentEditTransaction || isDirectCheckout() ? "" : `
          <button type="button" onclick="hapusItemKeranjang(${index})" class="checkout-remove-item" aria-label="Hapus ${escapeHtmlText(item.nama)} dari keranjang" title="Hapus item">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4.8h6V7m3 0-.8 12H6.8L6 7m4 3v5m4-5v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>`}
      </article>
    `;
  }).join("");

  const subtotalAfterVoucher = grandTotal;
  const discountValue = calculateVoucherDiscount(subtotalAfterVoucher);
  const totalAfterDiscount = Math.max(0, subtotalAfterVoucher - discountValue);

  if (subtotalEl) subtotalEl.textContent = formatRupiah(subtotalAfterVoucher);
  if (totalEl) totalEl.textContent = formatRupiah(totalAfterDiscount);
  if (voucherDiscountEl) voucherDiscountEl.textContent = `-${formatRupiah(discountValue)}`;

  const mobileTotal = document.getElementById("checkout-mobile-total");
  if (mobileTotal) mobileTotal.textContent = formatRupiah(totalAfterDiscount);

  if (voucherStatusEl) {
    const activeVoucher = getSelectedVoucher(subtotalAfterVoucher);
    if (activeVoucher) {
      const discountText = activeVoucher.type === "percent"
        ? `${activeVoucher.value}% dari subtotal`
        : `${formatRupiah(activeVoucher.value)} potongan`;
      voucherStatusEl.textContent = `${activeVoucher.code} · ${discountText}`;
      if (voucherInput) voucherInput.value = activeVoucher.code;
    } else {
      const selectedCode = sessionStorage.getItem("pixel_checkout_voucher");
      const vouchers = JSON.parse(localStorage.getItem("pixel_vouchers")) || [];
      const selectedVoucher = vouchers.find((voucher) => voucher.code === selectedCode && voucher.active);
      const minimum = Number(selectedVoucher?.minOrder || 0);
      if (selectedVoucher && subtotalAfterVoucher < minimum) {
        const remaining = minimum - subtotalAfterVoucher;
        voucherStatusEl.textContent = `Tambah ${formatRupiah(remaining)} lagi untuk memakai ${selectedVoucher.code}.`;
      } else {
        voucherStatusEl.textContent = "Belum ada voucher yang dipilih.";
      }
      if (voucherInput) voucherInput.value = selectedVoucher ? selectedVoucher.code : "";
    }
    if (voucherClearBtn) {
      voucherClearBtn.hidden = !Boolean(sessionStorage.getItem("pixel_checkout_voucher"));
    }
  }

  if (voucherAvailableEl) {
    const vouchers = JSON.parse(localStorage.getItem("pixel_vouchers")) || [];
    const activeVouchers = vouchers.filter((voucher) => voucher.active);

    if (!activeVouchers.length) {
      voucherAvailableEl.innerHTML = '<p class="voucher-box-value">Belum ada promo aktif saat ini.</p>';
    } else {
      voucherAvailableEl.innerHTML = activeVouchers.map((voucher) => {
        const label = voucher.type === "percent"
          ? `Diskon ${voucher.value}%`
          : `Potongan ${formatRupiah(voucher.value)}`;
        const minimum = Number(voucher.minOrder || 0);
        const isEligible = subtotalAfterVoucher >= minimum;
        const remaining = Math.max(0, minimum - subtotalAfterVoucher);
        const description = voucher.keterangan || voucher.nama || "Promo khusus Shopupedia";
        return `<article class="voucher-offer-card${isEligible ? "" : " is-ineligible"}">
          <div class="voucher-offer-heading">
            <strong class="voucher-offer-code">${escapeHtmlText(voucher.code)}</strong>
            <span class="voucher-offer-discount">${escapeHtmlText(label)}</span>
          </div>
          <p class="voucher-offer-description">${escapeHtmlText(description)}</p>
          <div class="voucher-offer-condition">
            <span>Min. belanja ${minimum ? formatRupiah(minimum) : "tanpa minimum"}</span>
            ${isEligible
              ? `<button type="button" class="voucher-offer-apply" data-voucher-code="${escapeHtmlText(voucher.code)}">Pakai voucher</button>`
              : `<span class="voucher-offer-remaining">Tambah ${formatRupiah(remaining)} lagi</span>`}
          </div>
        </article>`;
      }).join("");

      voucherAvailableEl.querySelectorAll(".voucher-offer-apply").forEach((button) => {
        button.addEventListener("click", () => {
          const code = button.dataset.voucherCode;
          if (voucherInput) voucherInput.value = code;
          sessionStorage.setItem("pixel_checkout_voucher", code);
          renderKeranjang();
        });
      });
    }
  }

  if (summaryItems) {
    summaryItems.innerHTML = cart.map((item) => {
      const image = getCheckoutImage(item.gambar);
      return `<div class="checkout-summary-item">
        ${image
          ? `<img src="${image}" alt="" loading="lazy" onerror="this.remove()">`
          : `<span class="checkout-summary-thumb-placeholder" aria-hidden="true"></span>`}
        <span>${escapeHtmlText(item.nama)} <small>× ${item.qty}</small></span>
      </div>`;
    }).join("");
  }
}

function getCheckoutImage(source) {
  if (typeof source !== "string" || !source.trim()) return "";
  const imageSource = source.trim();
  if (/^data:image\/(?:webp|jpeg|png|gif);base64,/i.test(imageSource)) return escapeHtmlText(imageSource);
  if (/^(?:https?:\/\/|assets\/images\/)[^\s"'<>]+$/i.test(imageSource)) return escapeHtmlText(imageSource);
  return "";
}

function ubahQty(index, delta) {
  let cart = JSON.parse(localStorage.getItem("pixel_cart")) || [];
  if (!cart[index]) return;

  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }

  localStorage.setItem("pixel_cart", JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent("cart:updated"));
  updateCartBadge();
  renderKeranjang();
}

function hapusItemKeranjang(index) {
  let cart = JSON.parse(localStorage.getItem("pixel_cart")) || [];
  cart.splice(index, 1);
  localStorage.setItem("pixel_cart", JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent("cart:updated"));
  updateCartBadge();
  renderKeranjang();
}

function setupVoucherHandlers() {
  const applyBtn = document.getElementById("voucher-apply-btn");
  const clearBtn = document.getElementById("voucher-clear-btn");
  const input = document.getElementById("voucher-code-input");
  if (!applyBtn || !input) return;

  const applyVoucher = () => {
    const code = input.value.trim().toUpperCase();
    if (!code) {
      sessionStorage.removeItem("pixel_checkout_voucher");
      renderKeranjang();
      return;
    }

    const vouchers = JSON.parse(localStorage.getItem("pixel_vouchers")) || [];
    const subtotal = getCheckoutItems().reduce((sum, item) => sum + item.harga * item.qty, 0);
    const matched = vouchers.find((voucher) => voucher.code.toUpperCase() === code && voucher.active);

    if (!matched) {
      sessionStorage.removeItem("pixel_checkout_voucher");
      renderKeranjang();
      const status = document.getElementById("voucher-status");
      if (status) status.textContent = "Kode voucher tidak valid atau tidak aktif.";
      return;
    }

    if (matched.minOrder && subtotal < matched.minOrder) {
      sessionStorage.removeItem("pixel_checkout_voucher");
      renderKeranjang();
      const status = document.getElementById("voucher-status");
      if (status) status.textContent = `Minimal belanja ${formatRupiah(matched.minOrder)} untuk memakai voucher ini.`;
      return;
    }

    sessionStorage.setItem("pixel_checkout_voucher", matched.code);
    renderKeranjang();
  };

  applyBtn.addEventListener("click", applyVoucher);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyVoucher();
    }
  });

  clearBtn?.addEventListener("click", () => {
    sessionStorage.removeItem("pixel_checkout_voucher");
    renderKeranjang();
  });
}

function setupCheckoutForm() {
  const form = document.getElementById("checkout-form");
  if (!form) return;

  setupVoucherHandlers();

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const cart = getCheckoutItems();
    if (cart.length === 0) {
      alert("Keranjang kamu masih kosong!");
      return;
    }

    const nama = paymentEditTransaction ? paymentEditTransaction.pelanggan : document.getElementById("cust-nama").value.trim();
    const email = paymentEditTransaction ? paymentEditTransaction.email : document.getElementById("cust-email").value.trim();
    const hp = paymentEditTransaction ? paymentEditTransaction.hp : document.getElementById("cust-hp").value.trim();
    const alamat = paymentEditTransaction ? paymentEditTransaction.alamat : document.getElementById("cust-alamat").value.trim();
    const catatan = paymentEditTransaction ? paymentEditTransaction.catatan : document.getElementById("cust-catatan").value.trim();
    const selectedMethod = document.querySelector('input[name="metode_bayar"]:checked');
    if (!selectedMethod) {
      alert("Pilih metode pembayaran terlebih dahulu.");
      return;
    }
    const metode = selectedMethod.value;

    if (paymentEditTransaction) {
      setCheckoutSubmitting(true);
      let transactions = JSON.parse(localStorage.getItem("pixel_transactions")) || [];
      transactions = transactions.map((transaction) => transaction.id === paymentEditTransaction.id
        ? {
          ...transaction,
          metode,
          status: "Menunggu Pembayaran",
          nomorVA: metode === "Transfer Bank"
            ? transaction.nomorVA || buatNomorVASimulasi(transaction.id)
            : ""
        }
        : transaction);
      localStorage.setItem("pixel_transactions", JSON.stringify(transactions));
      window.location.href = `pembayaran.html?id=${encodeURIComponent(paymentEditTransaction.id)}`;
      return;
    }

    const subtotal = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
    const selectedVoucher = getSelectedVoucher(subtotal);
    const discount = selectedVoucher ? calculateVoucherDiscount(subtotal) : 0;
    const total = Math.max(0, subtotal - discount);

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const invoiceId = `PIX-${year}${month}${day}-${randomSuffix}`;
    const nomorVA = metode === "Transfer Bank"
      ? buatNomorVASimulasi(invoiceId)
      : "";

    const transaksiBaru = {
      id: invoiceId,
      pelanggan: nama,
      email: email,
      hp: hp,
      alamat: alamat,
      catatan: catatan,
      metode: metode,
      status: "Menunggu Pembayaran",
      tanggal: `${year}-${month}-${day} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      nomorVA,
      akunPelanggan: (() => {
        const user = JSON.parse(localStorage.getItem("pixel_user") || "null");
        return user?.role === "customer" ? user.username : "";
      })(),
      voucher: selectedVoucher
        ? {
            code: selectedVoucher.code,
            type: selectedVoucher.type,
            value: selectedVoucher.value,
            discount: discount
          }
        : null,
      items: cart,
      total: total
    };

    setCheckoutSubmitting(true);
    let transactions = JSON.parse(localStorage.getItem("pixel_transactions")) || [];
    transactions.unshift(transaksiBaru);
    localStorage.setItem("pixel_transactions", JSON.stringify(transactions));

    if (isDirectCheckout()) {
      sessionStorage.removeItem("pixel_checkout_direct_items");
    } else {
      localStorage.setItem("pixel_cart", JSON.stringify([]));
      window.dispatchEvent(new CustomEvent("cart:updated"));
      updateCartBadge();
    }
    sessionStorage.removeItem("pixel_checkout_voucher");

    window.location.href = `pembayaran.html?id=${encodeURIComponent(invoiceId)}`;
  });
}

function setCheckoutSubmitting(isSubmitting) {
  const buttons = [
    document.getElementById("btn-submit-order"),
    document.getElementById("btn-submit-order-mobile")
  ].filter(Boolean);

  buttons.forEach((button) => {
    const label = button.querySelector("span");
    if (isSubmitting) {
      button.disabled = true;
      button.classList.add("is-loading");
      if (label) label.textContent = "Memproses pesanan...";
    }
  });
}