// ===== VIDEO SLIDESHOW =====
(function () {
  const videos = document.querySelectorAll('.hero-video');
  if (videos.length < 2) return;

  let current = 0;

  function nextVideo() {
    videos[current].classList.remove('active');
    videos[current].pause();
    current = (current + 1) % videos.length;
    videos[current].classList.add('active');
    videos[current].play().catch(() => {});
  }

  // Rotate every 8 seconds
  setInterval(nextVideo, 8000);

  // Ensure first video plays
  videos[0].play().catch(() => {});
})();

// ===== NAVBAR SCROLL STATE =====
(function () {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });
})();

// ===== MOBILE HAMBURGER =====
(function () {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('active');
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
    });
  });
})();

// ===== SCROLL REVEAL (Intersection Observer) =====
(function () {
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  reveals.forEach(el => observer.observe(el));
})();

// ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
// ===== SHOPPING CART =====
(function () {
  const BWP_TO_USD = 0.073; // approximate rate: 1 BWP ≈ 0.073 USD (adjust as needed)

  const STORAGE_KEY = 'adolfcustoms_cart_v1';

  const cartBtn = document.getElementById('cartBtn');
  const cartCount = document.getElementById('cartCount');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalBwp = document.getElementById('cartTotalBwp');
  const cartTotalUsd = document.getElementById('cartTotalUsd');
  const cartCheckout = document.getElementById('cartCheckout');

  if (!cartDrawer) return; // not on products page

  // Load cart from localStorage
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
    return 'P' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatUsd(n) {
    return '≈ $' + (n * BWP_TO_USD).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' USD';
  }

  function getProductData(id) {
    const card = document.querySelector(`.product-card[data-id="${id}"]`);
    if (!card) return null;
    return {
      id: id,
      name: card.dataset.name,
      price: parseFloat(card.dataset.price)
    };
  }

  function addToCart(id) {
    const product = getProductData(id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    }
    saveCart();
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
  }

  function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(id);
    } else {
      saveCart();
      renderCart();
    }
  }

  function renderCart() {
    // Count badge
    const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
    if (cartCount) cartCount.textContent = totalQty;

    // Items list
    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    } else {
      cartItemsEl.innerHTML = cart.map(item => `
        <div class="cart-item">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-price">${formatBwp(item.price)} each · ${formatUsd(item.price)}</span>
          <div class="cart-item-controls">
            <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
          </div>
          <button class="cart-item-remove" data-action="remove" data-id="${item.id}">Remove</button>
        </div>
      `).join('');
    }

    // Totals
    const totalBwp = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    cartTotalBwp.textContent = formatBwp(totalBwp);
    cartTotalUsd.textContent = formatUsd(totalBwp);

    // Checkout link
    if (cart.length === 0) {
      cartCheckout.classList.add('disabled');
      cartCheckout.removeAttribute('href');
    } else {
      cartCheckout.classList.remove('disabled');
      const lines = cart.map(i => `${i.qty} × ${i.name} — ${formatBwp(i.price * i.qty)}`).join('\n');
      const message =
`Hi AdolfCustoms, I'd like to order:

${lines}

Total: ${formatBwp(totalBwp)} (${formatUsd(totalBwp)})

Please confirm availability and collection/delivery.`;
      cartCheckout.href = `https://wa.me/26777429103?text=${encodeURIComponent(message)}`;
    }

    // Wire up qty / remove buttons
    cartItemsEl.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        if (action === 'inc') changeQty(id, 1);
        if (action === 'dec') changeQty(id, -1);
        if (action === 'remove') removeFromCart(id);
      });
    });
  }

  // Add-to-cart buttons
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      addToCart(id);
      const original = btn.textContent;
      btn.textContent = 'Added ✓';
      btn.classList.add('added');
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('added');
      }, 1200);
    });
  });

  // Drawer open / close
  function openCart() {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // Escape key closes
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCart();
  });

  // Initial render
  renderCart();
})();
