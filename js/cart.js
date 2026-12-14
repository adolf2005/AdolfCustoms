// ===== CART PAGE LOGIC =====
(function () {
  const BWP_TO_USD = 0.073; // keep in sync with main.js
  const STORAGE_KEY = 'adolfcustoms_cart_v1';

  const emptyEl = document.getElementById('cartPageEmpty');
  const contentEl = document.getElementById('cartPageContent');
  const itemsEl = document.getElementById('cartPageItems');
  const summaryItems = document.getElementById('summaryItems');
  const summaryBwp = document.getElementById('summaryBwp');
  const summaryUsd = document.getElementById('summaryUsd');
  const summaryTotalBwp = document.getElementById('summaryTotalBwp');
  const summaryTotalUsd = document.getElementById('summaryTotalUsd');
  const summaryCheckout = document.getElementById('summaryCheckout');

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
    if (item.qty <= 0) {
      cart = cart.filter(i => i.id !== id);
    }
    saveCart();
    render();
  }

  function removeItem(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    render();
  }

  function clearCart() {
    if (!confirm('Remove all items from your cart?')) return;
    cart = [];
    saveCart();
    render();
  }

  function render() {
    // Empty state
    if (cart.length === 0) {
      emptyEl.style.display = 'block';
      contentEl.style.display = 'none';
      return;
    }
    emptyEl.style.display = 'none';
    contentEl.style.display = 'grid';

    // Items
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

    // Wire buttons
    itemsEl.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        if (action === 'inc') changeQty(id, 1);
        if (action === 'dec') changeQty(id, -1);
        if (action === 'remove') removeItem(id);
      });
    });

    // Totals
    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    const totalBwp = cart.reduce((s, i) => s + i.price * i.qty, 0);

    summaryItems.textContent = totalQty;
    summaryBwp.textContent = formatBwp(totalBwp);
    summaryUsd.textContent = formatUsd(totalBwp);
    summaryTotalBwp.textContent = formatBwp(totalBwp);
    summaryTotalUsd.textContent = formatUsd(totalBwp);

    // WhatsApp checkout link
    const lines = cart.map(i => `${i.qty} × ${i.name} — ${formatBwp(i.price * i.qty)}`).join('\n');
    const message =
`Hi AdolfCustoms, I'd like to order:

${lines}

Total: ${formatBwp(totalBwp)} (${formatUsd(totalBwp)})

Please confirm availability and collection/delivery.`;
    summaryCheckout.href = `https://wa.me/26777429103?text=${encodeURIComponent(message)}`;
  }

  render();

  // Optional: expose clearCart for a future button
  window.adolfClearCart = clearCart;
})();
