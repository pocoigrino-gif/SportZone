(function () {
  const currentPage = document.body.dataset.page || 'home';
  const solidHeader = document.body.dataset.headerSolid === 'true';
  const waNumber = window.SPORTZONE_WHATSAPP || '62882005505152';

  const navItems = [
    { id: 'home', label: 'Beranda', href: 'index.html' },
    { id: 'products', label: 'Produk', href: 'products.html' },
    { id: 'about', label: 'Tentang', href: 'about.html' },
    { id: 'contact', label: 'Kontak', href: 'contact.html' },
    { id: 'blog', label: 'Blog', href: 'blog.html' }
  ];

  const navLinksHtml = navItems
    .map(
      (item) =>
        `<li><a href="${item.href}" class="nav-link ${item.id === currentPage ? 'active' : ''}">${item.label}</a></li>`
    )
    .join('');

  const headerMount = document.getElementById('siteHeaderMount');
  if (headerMount) {
    headerMount.innerHTML = `
      <header class="site-header ${solidHeader ? 'scrolled always-solid' : ''}" id="siteHeader">
        <div class="container header-inner">
          <a href="index.html" class="brand-logo" aria-label="Beranda SportZone">
            <img src="assets/images/logo-sportzone.svg" alt="SportZone Logo" class="logo-light" width="210" height="48">
            <img src="assets/images/logo-sportzone-dark.svg" alt="SportZone Logo" class="logo-dark" width="210" height="48">
          </a>

          <nav class="main-nav" id="mainNav" aria-label="Navigasi Utama">
            <ul class="nav-list">
              ${navLinksHtml}
            </ul>
          </nav>

          <div class="header-actions">
            <button type="button" class="cart-trigger" id="openCartBtn" aria-label="Buka keranjang belanja">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              <span class="cart-label">Keranjang</span>
              <span class="cart-badge" id="cartBadge">0</span>
            </button>

            <button type="button" class="mobile-menu-toggle" id="mobileMenuBtn" aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="mainNav">
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>
    `;
  }

  const footerMount = document.getElementById('siteFooterMount');
  if (footerMount) {
    footerMount.innerHTML = `
      <footer class="site-footer">
        <div class="container footer-inner">
          <div class="footer-brand">
            <img src="assets/images/logo-sportzone-dark.svg" alt="SportZone Surakarta" width="190" height="44">
            <p>Toko perlengkapan sepak bola, futsal, dan olahraga terpercaya di Kota Surakarta.</p>
          </div>
          <div class="footer-links">
            <a href="index.html">Beranda</a>
            <a href="products.html">Produk</a>
            <a href="about.html">Tentang Kami</a>
            <a href="blog.html">Blog</a>
            <a href="contact.html">Kontak</a>
          </div>
          <p class="footer-copy">© 2026 SportZone Surakarta • WhatsApp: +62 882-0055-05152</p>
        </div>
      </footer>

      <div class="cart-backdrop" id="cartBackdrop" aria-hidden="true"></div>
      <aside class="cart-drawer" id="cartDrawer" aria-label="Keranjang Belanja" aria-hidden="true">
        <div class="cart-header">
          <div>
            <h2>Keranjang Belanja</h2>
            <span class="cart-subtitle" id="cartSubtitle">0 item dipilih</span>
          </div>
          <div class="cart-header-actions">
            <button type="button" class="text-link-btn cart-clear-btn" id="clearCartBtn">Kosongkan</button>
            <button type="button" class="icon-close" id="closeCartBtn" aria-label="Tutup keranjang">&times;</button>
          </div>
        </div>

        <div class="cart-items" id="cartItems"></div>

        <div class="cart-footer" id="cartFooter">
          <div class="cart-summary-lines">
            <div class="cart-total-row">
              <span>Subtotal Produk</span>
              <strong id="cartTotal">Rp0</strong>
            </div>
            <p class="cart-shipping-note">Pilih metode pengiriman &amp; pembayaran di halaman checkout.</p>
          </div>

          <div class="cart-footer-actions">
            <a href="checkout.html" class="btn btn-primary btn-full" id="goCheckoutBtn">Lanjut ke Checkout →</a>
            <button type="button" class="btn btn-outline-wa btn-full" id="toggleQuickWaBtn">Atau Checkout Cepat via WhatsApp</button>
          </div>

          <form id="checkoutForm" class="checkout-form checkout-form-collapsed">
            <div class="form-group">
              <label for="buyerName">Nama Pemesan *</label>
              <input type="text" id="buyerName" placeholder="Nama lengkap Anda" required>
            </div>
            <div class="form-group">
              <label for="buyerAddress">Alamat / Kota Pengiriman *</label>
              <input type="text" id="buyerAddress" placeholder="Contoh: Jebres, Surakarta" required>
            </div>
            <div class="form-group">
              <label for="buyerNotes">Catatan Tambahan (opsional)</label>
              <input type="text" id="buyerNotes" placeholder="Contoh: Kirim hari ini / bungkus rapi">
            </div>
            <button type="submit" class="btn btn-whatsapp btn-full">Kirim Pesanan ke WhatsApp</button>
          </form>
        </div>
      </aside>

      <div class="modal-backdrop" id="articleModal" aria-hidden="true">
        <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <button type="button" class="icon-close modal-close" id="closeModalBtn" aria-label="Tutup jendela">&times;</button>
          <span class="blog-meta" id="modalMeta"></span>
          <h3 id="modalTitle"></h3>
          <div class="modal-content" id="modalContent"></div>
        </div>
      </div>

      <a href="https://wa.me/${waNumber}?text=Halo%20SportZone%2C%20saya%20ingin%20bertanya%20tentang%20produk." target="_blank" rel="noopener noreferrer" class="floating-wa" aria-label="Chat WhatsApp SportZone">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.03 2C6.5 2 2 6.5 2 12.03c0 1.77.46 3.5 1.34 5.02L2 22l5.09-1.33a9.98 9.98 0 0 0 4.94 1.31h.01c5.53 0 10.03-4.5 10.03-10.03C22.07 6.5 17.56 2 12.03 2zm5.84 14.22c-.25.7-1.45 1.34-2.01 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5.01-4.37-5.16-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38h.58c.19 0 .44-.07.69.53.25.6.86 2.09.94 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.76-.89.96-1.19.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.13.08.73-.17 1.43z"></path>
        </svg>
        <span>Chat WA</span>
      </a>

      <div class="toast" id="toast" role="status" aria-live="polite">
        <span id="toastText"></span>
        <button type="button" class="toast-action" id="toastOpenCartBtn">Lihat Keranjang</button>
      </div>
    `;
  }
})();
