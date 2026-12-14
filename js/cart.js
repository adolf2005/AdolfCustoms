// ===== CART PAGE + WHATSAPP ORDER =====
(function () {
  const BWP_TO_USD = 0.073;              // keep in sync with main.js
  const STORAGE_KEY = 'adolfcustoms_cart_v1';
  const WHATSAPP_NUMBER = '26777429103';

  const emptyEl = document.getElementById('cartPageEmpty');
  const contentEl = document.getElementById('cartPageContent');
  const itemsEl = document.getElementById('cartPageItems');
  const summaryItems = document.getElementById('summaryItems');
  const summaryBwp = document.getElementById('summaryBwp');
  const summaryUsd = document.getElementById('summaryUsd');
  const summaryTotalBwp = document.getElementById('summaryTotalBwp');
  const summaryTotalUsd = document.getElementById('summaryTotalUsd');
  const summaryCheckout = document.getElementById('summaryCheckout');
  const copyOrderBtn = document.getElementById('copyOrder');
  const orderModal = document.getElementById('orderModal');
  const orderModalClose = document.getElementById('orderModalClose');
  const orderRefEl = document.getElementById('orderRef');

  if (!itemsEl) return; // not on cart page

  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    cart = [];
  }

  function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  function formatBwp(n) {
    return 'P' + n.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatUsd(n) {
    return '≈ $' + (n * BWP_TO_USD).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' USD';
  }

  function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
    saveCart();
    render();
  }

  function removeItem(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    render();
  }

  function getOrderDetails() {
    return {
      name: (document.getElementById('orderName')?.value || '').trim(),
      phone: (document.getElementById('orderPhone')?.value || '').trim(),
      vehicle: (document.getElementById('orderVehicle')?.value || '').trim(),
      fulfilment: document.getElementById('orderFulfilment')?.value || 'Collection in Selebi Phikwe'
    };
  }

  function buildOrderMessage() {
    const totalBwp = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    const details = getOrderDetails();

    const lines = cart.map(
      i => `• ${i.qty} × ${i.name} — ${formatBwp(i.price * i.qty)}`
    ).join('\n');

    const ref = 'AC-' + Date.now().toString().slice(-6);

    let msg = `*NEW ORDER — AdolfCustoms*\n`;
    msg += `Order ref: ${ref}\n\n`;
    msg += `*Items (${totalQty}):*\n${lines}\n\n`;
    msg += `*Total: ${formatBwp(totalBwp)}* (${formatUsd(totalBwp)})\n\n`;

    msg += `*Customer details:*\n`;
    msg += `Name: ${details.name || '—'}\n`;
    msg += `Phone: ${details.phone || '—'}\n`;
    msg += `Vehicle: ${details.vehicle || '—'}\n`;
    msg += `Fulfilment: ${details.fulfilment}\n\n`;
    msg += `Please confirm availability and total.`;

    return { msg, ref };
  }

  function openWhatsAppOrder() {
    if (cart.length === 0) return;
    const { msg, ref } = buildOrderMessage();
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

    // Open WhatsApp in a new tab
    window.open(url, '_blank', 'noopener');

    // Show confirmation modal
    if (orderRefEl) orderRefEl.textContent = `Order reference: ${ref}`;
    if (orderModal) orderModal.classList.add('open');
  }

  async function copyOrderToClipboard() {
    if (cart.length === 0) return;
    const { msg } = buildOrderMessage();
    try {
      await navigator.clipboard.writeText(msg);
      const original = copyOrderBtn.textContent;
      copyOrderBtn.textContent = 'Copied ✓';
      setTimeout(() => { copyOrderBtn.textContent = original; }, 1600);
    } catch (e) {
      // Fallback: select text via prompt
      window.prompt('Copy your order details:', msg);
    }
  }

  function render() {
    if (cart.length === 0) {
      emptyEl.style.display = 'block';
      contentEl.style.display = 'none';
      return;
    }
    emptyEl.style.display = 'none';
    contentEl.style.display = 'grid';

    itemsEl.innerHTML = cart.map(item => {
      const lineBwp = item.price * item.qty;
      return `
        <div class="cart-page-item">
          <div class="cart-page-item-main">
            <h3>${item.name}</h3>
            <p class="cart-page-item-unit">${formatBwp(item.price)} each · ${formatUsd(item.price)}</p>
          </div>
          <div class="cart-page-item-qty">
            <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
          </div>
          <div class="cart-page-item-line">
            <span class="line-bwp">${formatBwp(lineBwp)}</span>
            <span class="line-usd">${formatUsd(lineBwp)}</span>
          </div>
          <button class="cart-page-remove" data-action="remove" data-id="${item.id}">Remove</button>
        </div>
      `;
    }).join('');

    itemsEl.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        if (action === 'inc') changeQty(id, 1);
        if (action === 'dec') changeQty(id, -1);
        if (action === 'remove') removeItem(id);
      });
    });

    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    const totalBwp = cart.reduce((s, i) => s + i.price * i.qty, 0);

    summaryItems.textContent = totalQty;
    summaryBwp.textContent = formatBwp(totalBwp);
    summaryUsd.textContent = formatUsd(totalBwp);
    summaryTotalBwp.textContent = formatBwp(totalBwp);
    summaryTotalUsd.textContent = formatUsd(totalBwp);
  }

  // Wire order buttons
  if (summaryCheckout) summaryCheckout.addEventListener('click', openWhatsAppOrder);
  if (copyOrderBtn) copyOrderBtn.addEventListener('click', copyOrderToClipboard);

  // Modal close
  if (orderModalClose) {
    orderModalClose.addEventListener('click', () => orderModal.classList.remove('open'));
  }
  if (orderModal) {
    orderModal.addEventListener('click', (e) => {
      if (e.target === orderModal) orderModal.classList.remove('open');
    });
  }

  render();
})();
