(function () {
  const WHATSAPP_NUMBER = window.SPORTZONE_WHATSAPP || '62882005505152';
  const PRODUCTS = window.SPORTZONE_PRODUCTS || [];
  const ARTICLES = window.SPORTZONE_ARTICLES || [];
  const CART_STORAGE_KEY = 'sportzone_cart_v1';

  let activeCategory = 'semua';
  let searchQuery = '';
  let sortMode = 'default';
  let activeBlogCategory = 'semua';
  const selectedSizes = {};
  let cart = loadCart();

  PRODUCTS.forEach((p) => {
    selectedSizes[p.id] = p.sizes[0];
  });

  // DOM refs
  const header = document.getElementById('siteHeader');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');
  const productsGrid = document.getElementById('productsGrid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productSearch = document.getElementById('productSearch');
  const productSort = document.getElementById('productSort');
  const productCountLabel = document.getElementById('productCountLabel');
  const cartBadge = document.getElementById('cartBadge');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const openCartBtn = document.getElementById('openCartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartFooterEl = document.getElementById('cartFooter');
  const cartSubtitleEl = document.getElementById('cartSubtitle');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const toggleQuickWaBtn = document.getElementById('toggleQuickWaBtn');
  const checkoutForm = document.getElementById('checkoutForm');
  const quickContactForm = document.getElementById('quickContactForm');
  const articleModal = document.getElementById('articleModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalMeta = document.getElementById('modalMeta');
  const modalTitle = document.getElementById('modalTitle');
  const modalContent = document.getElementById('modalContent');
  const toastEl = document.getElementById('toast');
  const toastTextEl = document.getElementById('toastText');
  const toastOpenCartBtn = document.getElementById('toastOpenCartBtn');
  const openSizeChartBtn = document.getElementById('openSizeChartBtn');
  const detailContainer = document.getElementById('productDetailContainer');
  const relatedGrid = document.getElementById('relatedProductsGrid');
  const blogArchiveGrid = document.getElementById('blogArchiveGrid');
  const blogFilterBtns = document.querySelectorAll('.blog-filter-btn');
  const fullCheckoutForm = document.getElementById('fullCheckoutForm');
  const checkoutEmptyState = document.getElementById('checkoutEmptyState');
  const checkoutMainGrid = document.getElementById('checkoutMainGrid');
  const checkoutSuccessView = document.getElementById('checkoutSuccessView');

  function formatRupiah(amount) {
    return 'Rp' + Number(amount).toLocaleString('id-ID');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Abaikan jika storage dibatasi
    }
  }

  let toastTimer;
  function showToast(message, showCartAction = false) {
    if (!toastEl) return;
    if (toastTextEl) {
      toastTextEl.textContent = message;
    } else {
      toastEl.textContent = message;
    }
    if (toastOpenCartBtn) {
      toastOpenCartBtn.style.display = showCartAction ? 'inline-flex' : 'none';
    }
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3400);
  }

  if (toastOpenCartBtn) {
    toastOpenCartBtn.addEventListener('click', () => {
      toastEl.classList.remove('show');
      openCart();
    });
  }

  // Sticky Header
  function handleScroll() {
    if (!header) return;
    if (header.classList.contains('always-solid')) {
      header.classList.add('scrolled');
      return;
    }
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile Menu
  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function buildProductCardHtml(product) {
    const chosenSize = selectedSizes[product.id] || product.sizes[0];
    const sizeButtons = product.sizes
      .map(
        (sz) =>
          `<button type="button" class="size-chip ${sz === chosenSize ? 'selected' : ''}" data-product-id="${product.id}" data-size="${sz}">${sz}</button>`
      )
      .join('');

    return `
      <article class="product-card">
        <a href="product-detail.html?id=${product.id}" class="product-media">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          ${product.badge ? `<span class="product-badge ${product.badgeClass}">${product.badge}</span>` : ''}
        </a>
        <div class="product-body">
          <span class="product-cat">${product.categoryLabel}</span>
          <h3 class="product-title"><a href="product-detail.html?id=${product.id}">${product.name}</a></h3>
          <p class="product-desc">${product.description}</p>
          <div class="size-group">
            <span class="size-label">Pilih Ukuran:</span>
            <div class="size-options">${sizeButtons}</div>
          </div>
          <div class="product-footer">
            <span class="product-price">${formatRupiah(product.price)}</span>
            <button type="button" class="btn-add-cart" data-add-id="${product.id}">+ Keranjang</button>
          </div>
        </div>
      </article>
    `;
  }

  function buildCleanProductCardHtml(product) {
    return `
      <article class="product-card product-card-clean">
        <a href="product-detail.html?id=${product.id}" class="product-media">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          ${product.badge ? `<span class="product-badge ${product.badgeClass}">${product.badge}</span>` : ''}
        </a>
        <div class="product-body product-body-clean">
          <span class="product-cat">${product.categoryLabel}</span>
          <h3 class="product-title"><a href="product-detail.html?id=${product.id}">${product.name}</a></h3>
          <div class="product-footer product-footer-clean">
            <span class="product-price">${formatRupiah(product.price)}</span>
            <button type="button" class="btn-add-clean" data-add-id="${product.id}" aria-label="Tambah ${product.name} ke keranjang">+ Keranjang</button>
          </div>
        </div>
      </article>
    `;
  }

  // Render Catalog Grid (on index.html & products.html)
  function renderProducts() {
    if (!productsGrid) return;

    const isCleanVariant = productsGrid.dataset.variant === 'clean';
    let filtered = PRODUCTS.filter((item) => {
      const matchesCat = activeCategory === 'semua' || item.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (sortMode === 'price-asc') {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sortMode === 'price-desc') {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    }

    const limitAttr = Number(productsGrid.dataset.limit || 0);
    if (limitAttr > 0 && activeCategory === 'semua' && !searchQuery.trim()) {
      if (isCleanVariant) {
        const homeIds = ['sepatu-bola-velocity', 'sepatu-futsal-arena', 'jersey-home-royal', 'bola-match-pro'];
        filtered = homeIds
          .map((id) => PRODUCTS.find((p) => p.id === id))
          .filter(Boolean)
          .slice(0, limitAttr);
      } else {
        filtered = filtered.filter((p) => p.featured).slice(0, limitAttr);
      }
    }

    if (productCountLabel) {
      productCountLabel.textContent = `Menampilkan ${filtered.length} produk`;
    }

    if (!filtered.length) {
      productsGrid.innerHTML =
        '<div class="empty-products">Produk tidak ditemukan. Coba pilih kategori lain atau hapus kata kunci pencarian.</div>';
      return;
    }

    productsGrid.innerHTML = filtered
      .map(isCleanVariant ? buildCleanProductCardHtml : buildProductCardHtml)
      .join('');
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category;
      renderProducts();
    });
  });

  if (productSearch) {
    productSearch.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });
  }

  if (productSort) {
    productSort.addEventListener('change', (e) => {
      sortMode = e.target.value;
      renderProducts();
    });
  }

  function handleProductGridInteraction(container) {
    if (!container) return;
    container.addEventListener('click', (e) => {
      const sizeBtn = e.target.closest('.size-chip');
      if (sizeBtn) {
        const { productId, size } = sizeBtn.dataset;
        selectedSizes[productId] = size;
        renderProducts();
        if (relatedGrid) renderRelatedProducts();
        return;
      }

      const addBtn = e.target.closest('[data-add-id]');
      if (addBtn) {
        const id = addBtn.dataset.addId;
        addToCart(id, selectedSizes[id], 1);
      }
    });
  }

  handleProductGridInteraction(productsGrid);
  handleProductGridInteraction(relatedGrid);

  // Product Detail Page
  let detailProduct = null;
  let detailQty = 1;

  function renderRelatedProducts() {
    if (!relatedGrid || !detailProduct) return;
    const related = PRODUCTS.filter((p) => p.id !== detailProduct.id).slice(0, 4);
    relatedGrid.innerHTML = related.map(buildProductCardHtml).join('');
  }

  function renderProductDetail() {
    if (!detailContainer) return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    detailProduct = PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];
    if (!detailProduct) return;

    document.title = `${detailProduct.name} - SportZone`;
    const breadcrumbName = document.getElementById('detailBreadcrumbName');
    if (breadcrumbName) breadcrumbName.textContent = detailProduct.name;

    let chosenSize = selectedSizes[detailProduct.id] || detailProduct.sizes[0];
    const renderView = () => {
      const sizeChips = detailProduct.sizes
        .map(
          (sz) =>
            `<button type="button" class="size-chip detail-size-chip ${sz === chosenSize ? 'selected' : ''}" data-sz="${sz}">${sz}</button>`
        )
        .join('');

      const specsList = (detailProduct.specs || [])
        .map((sp) => `<li>${sp}</li>`)
        .join('');

      const waMsg = encodeURIComponent(
        `Halo SportZone, saya ingin bertanya tentang produk *${detailProduct.name}* (Ukuran: ${chosenSize}).`
      );

      detailContainer.innerHTML = `
        <div class="detail-gallery">
          <div class="detail-image-wrap">
            <img src="${detailProduct.image}" alt="${detailProduct.name}">
            ${detailProduct.badge ? `<span class="product-badge ${detailProduct.badgeClass}">${detailProduct.badge}</span>` : ''}
          </div>
        </div>
        <div class="detail-info">
          <span class="product-cat">${detailProduct.categoryLabel}</span>
          <h1 class="detail-title">${detailProduct.name}</h1>
          <div class="detail-price">${formatRupiah(detailProduct.price)}</div>
          <p class="detail-desc">${detailProduct.description}</p>

          <div class="detail-option-block">
            <div class="detail-option-header">
              <span class="size-label">Pilih Ukuran: <strong>${chosenSize}</strong></span>
              <button type="button" class="text-link-btn" id="detailSizeChartBtn">Lihat Panduan Ukuran</button>
            </div>
            <div class="size-options">${sizeChips}</div>
          </div>

          <div class="detail-qty-row">
            <span class="size-label">Jumlah:</span>
            <div class="qty-box">
              <button type="button" id="detailQtyMinus" aria-label="Kurangi jumlah">−</button>
              <span id="detailQtyVal">${detailQty}</span>
              <button type="button" id="detailQtyPlus" aria-label="Tambah jumlah">+</button>
            </div>
          </div>

          <div class="detail-actions">
            <button type="button" class="btn btn-primary" id="detailAddToCartBtn">+ Tambah ke Keranjang</button>
            <button type="button" class="btn btn-orange" id="detailBuyNowBtn">Beli Sekarang</button>
            <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">Tanya via WhatsApp</a>
          </div>

          <div class="detail-specs">
            <h3>Spesifikasi Produk</h3>
            <ul>${specsList}</ul>
          </div>
        </div>
      `;

      detailContainer.querySelectorAll('.detail-size-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          chosenSize = btn.dataset.sz;
          selectedSizes[detailProduct.id] = chosenSize;
          renderView();
        });
      });

      const minusBtn = document.getElementById('detailQtyMinus');
      const plusBtn = document.getElementById('detailQtyPlus');
      const addBtn = document.getElementById('detailAddToCartBtn');
      const buyNowBtn = document.getElementById('detailBuyNowBtn');
      const chartBtn = document.getElementById('detailSizeChartBtn');

      if (minusBtn) {
        minusBtn.addEventListener('click', () => {
          if (detailQty > 1) {
            detailQty -= 1;
            renderView();
          }
        });
      }
      if (plusBtn) {
        plusBtn.addEventListener('click', () => {
          detailQty += 1;
          renderView();
        });
      }
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          addToCart(detailProduct.id, chosenSize, detailQty);
        });
      }
      if (buyNowBtn) {
        buyNowBtn.addEventListener('click', () => {
          addToCart(detailProduct.id, chosenSize, detailQty, false);
          window.location.href = 'checkout.html';
        });
      }
      if (chartBtn) {
        chartBtn.addEventListener('click', openSizeChartModal);
      }
    };

    renderView();
    renderRelatedProducts();
  }

  // Size Chart Modal (reuses modalBox)
  function openSizeChartModal() {
    if (!articleModal || !modalMeta || !modalTitle || !modalContent) return;
    modalMeta.textContent = 'Panduan Resmi SportZone';
    modalTitle.textContent = 'Panduan Ukuran (Size Chart)';
    modalContent.innerHTML = `
      <p>Gunakan tabel di bawah ini untuk memastikan ukuran sepatu atau jersey paling pas sebelum memesan:</p>
      <h4>Ukuran Sepatu Bola, Futsal &amp; Turf</h4>
      <table class="size-table">
        <thead>
          <tr><th>Ukuran EU</th><th>Panjang Kaki (cm)</th></tr>
        </thead>
        <tbody>
          <tr><td>39</td><td>24.5 cm</td></tr>
          <tr><td>40</td><td>25.0 cm</td></tr>
          <tr><td>41</td><td>26.0 cm</td></tr>
          <tr><td>42</td><td>26.5 cm</td></tr>
          <tr><td>43</td><td>27.5 cm</td></tr>
          <tr><td>44</td><td>28.0 cm</td></tr>
        </tbody>
      </table>
      <h4>Ukuran Jersey Dry-Fit</h4>
      <table class="size-table">
        <thead>
          <tr><th>Ukuran</th><th>Lebar Dada</th><th>Panjang Baju</th></tr>
        </thead>
        <tbody>
          <tr><td>S</td><td>48 cm</td><td>68 cm</td></tr>
          <tr><td>M</td><td>50 cm</td><td>70 cm</td></tr>
          <tr><td>L</td><td>52 cm</td><td>72 cm</td></tr>
          <tr><td>XL</td><td>54 cm</td><td>74 cm</td></tr>
          <tr><td>XXL</td><td>57 cm</td><td>76 cm</td></tr>
        </tbody>
      </table>
    `;
    articleModal.classList.add('open');
    articleModal.setAttribute('aria-hidden', 'false');
  }

  if (openSizeChartBtn) {
    openSizeChartBtn.addEventListener('click', openSizeChartModal);
  }

  // Blog Archive Render (on blog.html)
  function renderBlogArchive() {
    if (!blogArchiveGrid) return;
    const filtered = ARTICLES.filter(
      (a) => activeBlogCategory === 'semua' || a.category === activeBlogCategory
    );

    blogArchiveGrid.innerHTML = filtered
      .map((art) => {
        const idx = ARTICLES.indexOf(art);
        return `
          <article class="blog-card">
            <div class="blog-media">
              <img src="${art.image}" alt="${art.title}" loading="lazy">
            </div>
            <div class="blog-body">
              <span class="blog-meta">${art.meta} • ${art.date}</span>
              <h3>${art.title}</h3>
              <p>${art.excerpt}</p>
              <button type="button" class="read-more-btn" data-article="${idx}">Baca Selengkapnya →</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  blogFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      blogFilterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeBlogCategory = btn.dataset.blogCategory;
      renderBlogArchive();
    });
  });

  // Cart Logic
  function addToCart(productId, size, qty = 1, notify = true) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId && item.size === size);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size,
        qty
      });
    }

    saveCart();
    renderCart();
    if (notify) {
      showToast(`${qty}x ${product.name} (${size}) masuk keranjang`, true);
    }
  }

  function clearCart() {
    cart = [];
    saveCart();
    renderCart();
    showToast('Keranjang belanja dikosongkan');
  }

  function updateQty(index, delta) {
    if (!cart[index]) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart();
    renderCart();
  }

  function removeItem(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
  }

  function renderCart() {
    if (!cartBadge || !cartItemsEl || !cartTotalEl || !cartFooterEl) return;
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartBadge.textContent = totalCount;
    cartTotalEl.textContent = formatRupiah(totalAmount);
    if (cartSubtitleEl) {
      cartSubtitleEl.textContent = `${totalCount} item dipilih`;
    }
    if (clearCartBtn) {
      clearCartBtn.style.display = cart.length ? 'inline-block' : 'none';
    }

    if (!cart.length) {
      cartItemsEl.innerHTML =
        '<div class="cart-empty"><p>Keranjang belanja Anda masih kosong.</p><p>Silakan pilih produk sepatu, jersey, atau perlengkapan lainnya.</p><a href="products.html" class="btn btn-primary" style="margin-top:10px;">Jelajahi Produk</a></div>';
      cartFooterEl.style.display = 'none';
      renderCheckoutPage();
      return;
    }

    cartFooterEl.style.display = 'block';
    cartItemsEl.innerHTML = cart
      .map(
        (item, index) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}">
          <div>
            <a href="product-detail.html?id=${item.id}" class="cart-item-title">${item.name}</a>
            <div class="cart-item-meta">Ukuran: <strong>${item.size}</strong> • ${formatRupiah(item.price)} / pcs</div>
            <div class="cart-item-subtotal">Subtotal: <strong>${formatRupiah(item.price * item.qty)}</strong></div>
            <div class="cart-item-controls">
              <div class="qty-box">
                <button type="button" data-qty-minus="${index}" aria-label="Kurangi jumlah">−</button>
                <span>${item.qty}</span>
                <button type="button" data-qty-plus="${index}" aria-label="Tambah jumlah">+</button>
              </div>
              <button type="button" class="remove-item-btn" data-remove-index="${index}">Hapus</button>
            </div>
          </div>
        </div>
      `
      )
      .join('');

    renderCheckoutPage();
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', clearCart);
  }

  if (toggleQuickWaBtn && checkoutForm) {
    toggleQuickWaBtn.addEventListener('click', () => {
      const isHidden = checkoutForm.classList.toggle('checkout-form-collapsed');
      toggleQuickWaBtn.textContent = isHidden
        ? 'Atau Checkout Cepat via WhatsApp'
        : 'Tutup Form Checkout Cepat';
    });
  }

  if (cartItemsEl) {
    cartItemsEl.addEventListener('click', (e) => {
      const minus = e.target.closest('[data-qty-minus]');
      if (minus) return updateQty(Number(minus.dataset.qtyMinus), -1);

      const plus = e.target.closest('[data-qty-plus]');
      if (plus) return updateQty(Number(plus.dataset.qtyPlus), 1);

      const remove = e.target.closest('[data-remove-index]');
      if (remove) return removeItem(Number(remove.dataset.removeIndex));
    });
  }

  function openCart() {
    if (!cartDrawer || !cartBackdrop) return;
    cartDrawer.classList.add('open');
    cartBackdrop.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeCart() {
    if (!cartDrawer || !cartBackdrop) return;
    cartDrawer.classList.remove('open');
    cartBackdrop.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
  }

  if (openCartBtn) openCartBtn.addEventListener('click', openCart);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);

  // WhatsApp Checkout
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!cart.length) return;

      const name = document.getElementById('buyerName').value.trim();
      const address = document.getElementById('buyerAddress').value.trim();
      const notes = document.getElementById('buyerNotes').value.trim();

      const lines = [
        'Halo *SportZone*, saya ingin memesan produk berikut:',
        ''
      ];

      cart.forEach((item, idx) => {
        lines.push(
          `${idx + 1}. *${item.name}* (Ukuran: ${item.size}) x${item.qty} = ${formatRupiah(item.price * item.qty)}`
        );
      });

      const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      lines.push('');
      lines.push(`*Total Pesanan:* ${formatRupiah(totalAmount)}`);
      lines.push(`*Nama Pemesan:* ${name}`);
      lines.push(`*Alamat / Kota:* ${address}`);
      if (notes) lines.push(`*Catatan:* ${notes}`);

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // Quick Contact Form to WhatsApp
  if (quickContactForm) {
    quickContactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const topic = document.getElementById('contactTopic').value;
      const message = document.getElementById('contactMessage').value.trim();

      const text = `Halo *SportZone*, perkenalkan saya *${name}*.\nKeperluan: ${topic}\nPesan: ${message}`;
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // Blog Article Modal (delegated so it works on index.html and blog.html)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.read-more-btn');
    if (!btn) return;
    const article = ARTICLES[Number(btn.dataset.article)];
    if (!article || !articleModal) return;
    modalMeta.textContent = `${article.meta} • ${article.date}`;
    modalTitle.textContent = article.title;
    modalContent.innerHTML = article.paragraphs.map((p) => `<p>${p}</p>`).join('');
    articleModal.classList.add('open');
    articleModal.setAttribute('aria-hidden', 'false');
  });

  function closeModal() {
    if (!articleModal) return;
    articleModal.classList.remove('open');
    articleModal.setAttribute('aria-hidden', 'true');
  }

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (articleModal) {
    articleModal.addEventListener('click', (e) => {
      if (e.target === articleModal) closeModal();
    });
  }

  // Full Checkout Page Logic (checkout.html)
  function generateOrderCode() {
    const now = new Date();
    const y = String(now.getFullYear()).slice(-2);
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const rand = Math.floor(100 + Math.random() * 900);
    return `SZ-${y}${m}${d}-${rand}`;
  }

  let draftOrderCode = generateOrderCode();

  function getSelectedShipping() {
    const checked = document.querySelector('input[name="shippingMethod"]:checked');
    if (!checked) return { label: 'Ambil di Toko (Surakarta)', fee: 0 };
    return {
      label: checked.dataset.label || checked.value,
      fee: Number(checked.dataset.fee || 0)
    };
  }

  function renderCheckoutPage() {
    if (!checkoutMainGrid || !checkoutEmptyState) return;
    if (checkoutSuccessView && checkoutSuccessView.style.display === 'block') return;

    const codePreview = document.getElementById('coOrderCodePreview');
    if (codePreview) codePreview.textContent = `#${draftOrderCode}`;

    if (!cart.length) {
      checkoutMainGrid.style.display = 'none';
      checkoutEmptyState.style.display = 'block';
      return;
    }

    checkoutEmptyState.style.display = 'none';
    checkoutMainGrid.style.display = 'grid';

    const coItemsList = document.getElementById('coItemsList');
    const coItemCount = document.getElementById('coItemCount');
    const coSubtotal = document.getElementById('coSubtotal');
    const coShippingFee = document.getElementById('coShippingFee');
    const coGrandTotal = document.getElementById('coGrandTotal');

    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = getSelectedShipping();
    const grandTotal = subtotal + shipping.fee;

    if (coItemCount) coItemCount.textContent = totalCount;
    if (coSubtotal) coSubtotal.textContent = formatRupiah(subtotal);
    if (coShippingFee) {
      coShippingFee.textContent = shipping.fee === 0 ? 'Gratis' : formatRupiah(shipping.fee);
    }
    if (coGrandTotal) coGrandTotal.textContent = formatRupiah(grandTotal);

    if (coItemsList) {
      coItemsList.innerHTML = cart
        .map(
          (item, index) => `
          <div class="co-item-row">
            <img src="${item.image}" alt="${item.name}">
            <div class="co-item-info">
              <div class="co-item-name">${item.name}</div>
              <div class="co-item-meta">Ukuran: <strong>${item.size}</strong> • ${formatRupiah(item.price)}</div>
              <div class="co-item-actions">
                <div class="qty-box">
                  <button type="button" data-co-minus="${index}" aria-label="Kurangi jumlah">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-co-plus="${index}" aria-label="Tambah jumlah">+</button>
                </div>
                <strong class="co-item-line-total">${formatRupiah(item.price * item.qty)}</strong>
              </div>
            </div>
            <button type="button" class="co-remove-btn" data-co-remove="${index}" aria-label="Hapus produk">&times;</button>
          </div>
        `
        )
        .join('');
    }
  }

  const coItemsListEl = document.getElementById('coItemsList');
  if (coItemsListEl) {
    coItemsListEl.addEventListener('click', (e) => {
      const minus = e.target.closest('[data-co-minus]');
      if (minus) return updateQty(Number(minus.dataset.coMinus), -1);

      const plus = e.target.closest('[data-co-plus]');
      if (plus) return updateQty(Number(plus.dataset.coPlus), 1);

      const remove = e.target.closest('[data-co-remove]');
      if (remove) return removeItem(Number(remove.dataset.coRemove));
    });
  }

  function syncRadioCards(containerId, inputName) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.addEventListener('change', () => {
      container.querySelectorAll('.radio-card').forEach((card) => {
        const input = card.querySelector(`input[name="${inputName}"]`);
        card.classList.toggle('selected', Boolean(input && input.checked));
      });
      renderCheckoutPage();
    });
  }

  syncRadioCards('shippingOptions', 'shippingMethod');
  syncRadioCards('paymentOptions', 'paymentMethod');

  if (fullCheckoutForm) {
    fullCheckoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!cart.length) return;

      const name = document.getElementById('coName').value.trim();
      const phone = document.getElementById('coPhone').value.trim();
      const email = document.getElementById('coEmail').value.trim();
      const street = document.getElementById('coStreet').value.trim();
      const city = document.getElementById('coCity').value.trim();
      const postal = document.getElementById('coPostal').value.trim();
      const notes = document.getElementById('coNotes').value.trim();
      const shipping = getSelectedShipping();
      const paymentEl = document.querySelector('input[name="paymentMethod"]:checked');
      const paymentMethod = paymentEl ? paymentEl.value : 'Transfer Bank';

      const orderItems = cart.map((item) => ({ ...item }));
      const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);
      const grandTotal = subtotal + shipping.fee;
      const fullAddress = `${street}, ${city}${postal ? ` (${postal})` : ''}`;
      const orderCode = draftOrderCode;

      const lines = [
        `Halo *SportZone*, saya ingin konfirmasi pesanan *#${orderCode}*:`,
        '',
        '*Detail Produk:*'
      ];

      orderItems.forEach((item, idx) => {
        lines.push(
          `${idx + 1}. *${item.name}* (Uk: ${item.size}) × ${item.qty} = ${formatRupiah(item.price * item.qty)}`
        );
      });

      lines.push('');
      lines.push(`*Subtotal Produk:* ${formatRupiah(subtotal)}`);
      lines.push(`*Pengiriman:* ${shipping.label} (${shipping.fee === 0 ? 'Gratis' : formatRupiah(shipping.fee)})`);
      lines.push(`*Total Pembayaran:* ${formatRupiah(grandTotal)}`);
      lines.push(`*Metode Pembayaran:* ${paymentMethod}`);
      lines.push('');
      lines.push('*Data Penerima:*');
      lines.push(`Nama: ${name}`);
      lines.push(`WhatsApp: ${phone}`);
      if (email) lines.push(`Email: ${email}`);
      lines.push(`Alamat: ${fullAddress}`);
      if (notes) lines.push(`Catatan: ${notes}`);

      const waText = lines.join('\n');
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;

      try {
        localStorage.setItem(
          'sportzone_last_order',
          JSON.stringify({
            orderCode,
            createdAt: new Date().toLocaleString('id-ID'),
            name,
            phone,
            fullAddress,
            shipping,
            paymentMethod,
            subtotal,
            grandTotal,
            items: orderItems
          })
        );
      } catch {
        // Abaikan jika storage dibatasi
      }

      // Render Invoice Confirmation View
      const invoiceBox = document.getElementById('coInvoiceBox');
      const reopenWaBtn = document.getElementById('coReopenWaBtn');
      const copyBtn = document.getElementById('coCopyInvoiceBtn');
      const stepTwoPill = document.getElementById('stepTwoPill');
      const stepThreePill = document.getElementById('stepThreePill');

      if (stepTwoPill) {
        stepTwoPill.classList.remove('active');
        stepTwoPill.classList.add('done');
        const dot = stepTwoPill.querySelector('.step-dot');
        if (dot) dot.textContent = '✓';
      }
      if (stepThreePill) {
        stepThreePill.classList.add('active');
      }

      if (invoiceBox) {
        invoiceBox.innerHTML = `
          <div class="invoice-meta-grid">
            <div><small>Kode Pesanan</small><strong>#${orderCode}</strong></div>
            <div><small>Pemesan</small><strong>${name} (${phone})</strong></div>
            <div><small>Pengiriman</small><strong>${shipping.label}</strong></div>
            <div><small>Pembayaran</small><strong>${paymentMethod}</strong></div>
            <div class="invoice-span-2"><small>Alamat</small><strong>${fullAddress}</strong></div>
          </div>
          <div class="invoice-items">
            ${orderItems
              .map(
                (item) =>
                  `<div class="invoice-item-line"><span>${item.name} (${item.size}) × ${item.qty}</span><strong>${formatRupiah(item.price * item.qty)}</strong></div>`
              )
              .join('')}
          </div>
          <div class="invoice-totals">
            <div class="invoice-item-line"><span>Subtotal</span><span>${formatRupiah(subtotal)}</span></div>
            <div class="invoice-item-line"><span>Ongkos Kirim</span><span>${shipping.fee === 0 ? 'Gratis' : formatRupiah(shipping.fee)}</span></div>
            <div class="invoice-item-line invoice-grand"><span>Total Pembayaran</span><strong>${formatRupiah(grandTotal)}</strong></div>
          </div>
        `;
      }

      if (reopenWaBtn) reopenWaBtn.href = waUrl;
      if (copyBtn) {
        copyBtn.onclick = () => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(waText).then(() => {
              showToast('Detail pesanan berhasil disalin!');
            });
          } else {
            showToast('Silakan lanjutkan langsung lewat tombol WhatsApp');
          }
        };
      }

      checkoutMainGrid.style.display = 'none';
      checkoutSuccessView.style.display = 'block';

      cart = [];
      saveCart();
      renderCart();

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // Unified Complaint & Service Form (contact.html)
  const unifiedComplaintForm = document.getElementById('unifiedComplaintForm');
  if (unifiedComplaintForm) {
    const TOPIC_CONFIG = {
      komplain: {
        label: 'Komplain Produk',
        pickerTitle: '1. Klik Produk yang Ingin Dikomplain (Bisa Pilih Lebih dari Satu)',
        partTitle: '2. Pilih Bagian Keluhan (Produk, Pelayanan & Lainnya)',
        submitText: 'Kirim Komplain & Catat Tiket via WhatsApp',
        parts: [
          {
            id: 'produk',
            label: 'Kualitas & Kondisi Produk',
            desc: 'Kualitas Bahan, Jahitan & Lem: Kelayakan produk, kerapihan jahitan sepatu/jersey, kekuatan lem, dan kelengkapan isi paket.',
            subIssues: ['Jahitan / lem kurang rapi', 'Produk cacat / lecet', 'Ukuran tidak sesuai pesanan', 'Salah kirim barang / varian', 'Sablon jersey tidak sesuai']
          },
          {
            id: 'cs',
            label: 'Admin & Customer Service',
            desc: 'Pelayanan CS & Admin: Keramahan, kejelasan informasi stok/ukuran, dan kecepatan balasan saat konsultasi.',
            subIssues: ['Respon admin lambat', 'Info stok kurang akurat', 'Kendala konsultasi custom jersey', 'Pelayanan kurang ramah']
          },
          {
            id: 'pengiriman',
            label: 'Pengiriman & Packing',
            desc: 'Pengemasan & Ekspedisi: Kerapihan packing paket, keamanan dus sepatu, ketepatan waktu kurir, dan nomor resi.',
            subIssues: ['Paket terlambat tiba', 'Dus / kemasan penyok', 'Barang kurang dalam paket', 'Kendala lacak resi']
          },
          {
            id: 'pembayaran',
            label: 'Website & Pembayaran',
            desc: 'Sistem Order & Pembayaran: Kemudahan keranjang belanja, konfirmasi transfer/QRIS, dan kejelasan total biaya.',
            subIssues: ['Kendala konfirmasi transfer', 'Kesulitan checkout di web', 'Info ongkir kurang jelas', 'Ajukan retur / tukar ukuran']
          }
        ]
      },
      tanya: {
        label: 'Tanya Stok & Ukuran',
        pickerTitle: '1. Klik Produk yang Ingin Ditanyakan (Opsional — Bisa Pilih Lebih dari Satu)',
        partTitle: '2. Pilih Topik Pertanyaan Produk',
        submitText: 'Tanyakan ke Admin via WhatsApp',
        parts: [
          {
            id: 'stok',
            label: 'Ketersediaan Stok & Size',
            desc: 'Cek Stok Real-Time: Pastikan ukuran sepatu (39–44) atau ukuran jersey (S–XXL) tersedia sebelum checkout.',
            subIssues: ['Cek stok ukuran sepatu', 'Cek stok warna / varian', 'Kapan barang restock']
          },
          {
            id: 'sizechart',
            label: 'Konsultasi Ukuran & Bahan',
            desc: 'Panduan Ukuran & Tipe Lapangan: Rekomendasi sol FG, TF, atau IC serta jenis bahan dry-fit jersey.',
            subIssues: ['Rekomendasi ukuran kaki (cm)', 'Pilih sol FG / TF / Futsal', 'Tanya detail bahan jersey']
          },
          {
            id: 'custom',
            label: 'Order Jersey Custom Tim',
            desc: 'Jersey Klub & Komunitas: Minimal order, estimasi lama produksi, dan harga paket tim/lusinan.',
            subIssues: ['Estimasi harga paket tim', 'Cetak nama & nomor punggung', 'Lama waktu pengerjaan']
          },
          {
            id: 'kirim',
            label: 'Estimasi Ongkir & COD',
            desc: 'Pengiriman Solo Raya & Nasional: Tarif kurir instan Surakarta, ambil di toko, atau ekspedisi reguler.',
            subIssues: ['Ambil langsung di toko', 'Kurir instan / COD Solo', 'Estimasi kirim luar kota']
          }
        ]
      },
      saran: {
        label: 'Saran Layanan',
        pickerTitle: '1. Klik Produk Terkait Saran Anda (Opsional — Bisa Pilih Lebih dari Satu)',
        partTitle: '2. Pilih Bidang Saran Perbaikan',
        submitText: 'Kirim Saran Layanan via WhatsApp',
        parts: [
          {
            id: 'katalog',
            label: 'Tambah Produk & Merek',
            desc: 'Usulan Katalog Baru: Saran model sepatu bola/futsal, merek, warna jersey, atau aksesori baru di SportZone.',
            subIssues: ['Tambah merek sepatu baru', 'Tambah variasi warna jersey', 'Tambah perlengkapan latihan', 'Sediakan ukuran besar (45+)']
          },
          {
            id: 'promo',
            label: 'Promo & Paket Tim',
            desc: 'Penawaran & Diskon: Saran paket bundling sepatu + kaos kaki, diskon tim SSB, atau promo hari besar.',
            subIssues: ['Promo bundling hemat', 'Diskon khusus tim / SSB', 'Voucher gratis ongkir']
          },
          {
            id: 'web',
            label: 'Fitur & Tampilan Website',
            desc: 'Pengalaman Belanja Online: Kemudahan mencari produk, filter ukuran, dan alur keranjang checkout.',
            subIssues: ['Tambah video review produk', 'Filter ukuran lebih lengkap', 'Tambahkan metode bayar otomatis']
          },
          {
            id: 'layanan',
            label: 'Layanan Toko & CS',
            desc: 'Peningkatan Layanan: Jam operasional, garansi tukar ukuran, dan kecepatan respon admin WhatsApp.',
            subIssues: ['Percepat proses custom jersey', 'Perpanjang jam layanan CS', 'Tambahkan titik COD baru']
          }
        ]
      },
      kritik: {
        label: 'Kritik Toko',
        pickerTitle: '1. Klik Produk yang Ingin Dikritik (Opsional — Bisa Pilih Lebih dari Satu)',
        partTitle: '2. Pilih Aspek yang Ingin Dikritik',
        submitText: 'Kirim Kritik Resmi via WhatsApp',
        parts: [
          {
            id: 'mutu',
            label: 'Mutu Barang & Harga',
            desc: 'Evaluasi Produk & Harga: Kritik mengenai daya tahan barang, kesesuaian foto dengan asli, atau kesesuaian harga.',
            subIssues: ['Kualitas bahan perlu ditingkatkan', 'Harga kurang bersaing', 'Foto produk kurang detail']
          },
          {
            id: 'pelayanan',
            label: 'Pelayanan Admin & Toko',
            desc: 'Evaluasi Staf & Admin: Kritik terkait sikap pelayanan, ketelitian pencatatan order, dan kecepatan respon.',
            subIssues: ['Admin kurang teliti mencatat order', 'Balasan chat terlalu lama', 'Penjelasan kurang lengkap']
          },
          {
            id: 'operasional',
            label: 'Pengiriman & Stok',
            desc: 'Evaluasi Pengemasan & Stok: Kritik mengenai stok kosong mendadak atau kondisi kemasan saat diterima.',
            subIssues: ['Stok produk sering habis', 'Pengiriman kurang cepat', 'Packing perlu lebih aman']
          },
          {
            id: 'website',
            label: 'Website & Navigasi',
            desc: 'Evaluasi Tampilan Web: Kritik tentang kejelasan informasi, kecepatan halaman, atau kenyamanan di HP.',
            subIssues: ['Informasi produk kurang jelas', 'Tampilan di HP perlu dirapikan', 'Panduan ukuran kurang menonjol']
          }
        ]
      }
    };

    const topicTabsEl = document.getElementById('complaintTopicTabs');
    const pickerStepTitle = document.getElementById('pickerStepTitle');
    const clearPickerBtn = document.getElementById('clearPickerBtn');
    const pickerCatFilters = document.getElementById('pickerCatFilters');
    const pickerProductGrid = document.getElementById('pickerProductGrid');
    const pickerSelectedBar = document.getElementById('pickerSelectedBar');
    const pickerSelectedLabel = document.getElementById('pickerSelectedLabel');
    const pickerSelectedTags = document.getElementById('pickerSelectedTags');
    const partStepTitle = document.getElementById('partStepTitle');
    const complaintPartPills = document.getElementById('complaintPartPills');
    const partDescriptionText = document.getElementById('partDescriptionText');
    const complaintSubIssues = document.getElementById('complaintSubIssues');
    const cpRatingGroup = document.getElementById('cpRatingGroup');
    const cpRatingText = document.getElementById('cpRatingText');
    const cpSubmitBtn = document.getElementById('cpSubmitBtn');
    const ticketConfirmBox = document.getElementById('complaintTicketConfirm');

    let activeTopic = 'komplain';
    let pickerCategory = 'semua';
    let selectedComplaintProducts = [];
    let activePartIndex = 0;
    let selectedSubIssues = new Set();
    let cpRating = 4;

    const ratingLabels = {
      1: '1 / 5 (Sangat Kurang)',
      2: '2 / 5 (Kurang)',
      3: '3 / 5 (Cukup)',
      4: '4 / 5 (Baik)',
      5: '5 / 5 (Sangat Puas)'
    };

    function renderPickerGrid() {
      if (!pickerProductGrid) return;
      const list = PRODUCTS.filter(
        (p) => pickerCategory === 'semua' || p.category === pickerCategory
      );

      pickerProductGrid.innerHTML = list
        .map((prod) => {
          const isSelected = selectedComplaintProducts.some((item) => item.id === prod.id);
          return `
            <div class="picker-item-card ${isSelected ? 'selected' : ''}" data-pick-id="${prod.id}">
              <img src="${prod.image}" alt="${escapeHtml(prod.name)}" class="picker-item-thumb" loading="lazy">
              <div class="picker-item-meta">
                <div class="picker-item-name">${escapeHtml(prod.name)}</div>
                <div class="picker-item-price">${formatRupiah(prod.price)}</div>
              </div>
              <span class="picker-checkbox ${isSelected ? 'checked' : ''}" aria-hidden="true">${isSelected ? '✓' : ''}</span>
            </div>
          `;
        })
        .join('');

      const count = selectedComplaintProducts.length;
      if (clearPickerBtn) {
        clearPickerBtn.style.display = count ? 'inline-block' : 'none';
        clearPickerBtn.textContent = `Hapus Pilihan (${count})`;
      }

      if (pickerSelectedBar && pickerSelectedLabel && pickerSelectedTags) {
        if (count) {
          pickerSelectedBar.style.display = 'flex';
          pickerSelectedLabel.textContent = `Produk dipilih (${count}):`;
          pickerSelectedTags.innerHTML = selectedComplaintProducts
            .map(
              (prod) => `
              <span class="selected-prod-tag">
                <span>${escapeHtml(prod.name)}</span>
                <button type="button" data-unpick-id="${prod.id}" aria-label="Hapus ${escapeHtml(prod.name)}">&times;</button>
              </span>
            `
            )
            .join('');
        } else {
          pickerSelectedBar.style.display = 'none';
          pickerSelectedTags.innerHTML = '';
        }
      }
    }

    function renderPartsAndSubIssues() {
      const cfg = TOPIC_CONFIG[activeTopic] || TOPIC_CONFIG.komplain;
      if (pickerStepTitle) pickerStepTitle.textContent = cfg.pickerTitle;
      if (partStepTitle) partStepTitle.textContent = cfg.partTitle;
      if (cpSubmitBtn) cpSubmitBtn.textContent = cfg.submitText;

      const parts = cfg.parts;
      if (activePartIndex >= parts.length) activePartIndex = 0;

      if (complaintPartPills) {
        complaintPartPills.innerHTML = parts
          .map(
            (part, idx) =>
              `<button type="button" class="part-pill ${idx === activePartIndex ? 'active' : ''}" data-part-idx="${idx}">${escapeHtml(part.label)}</button>`
          )
          .join('');
      }

      const activePart = parts[activePartIndex];
      if (partDescriptionText && activePart) {
        const colonIdx = activePart.desc.indexOf(':');
        if (colonIdx > -1) {
          const boldHead = escapeHtml(activePart.desc.slice(0, colonIdx + 1));
          const restDesc = escapeHtml(activePart.desc.slice(colonIdx + 1));
          partDescriptionText.innerHTML = `<strong>${boldHead}</strong>${restDesc}`;
        } else {
          partDescriptionText.textContent = activePart.desc;
        }
      }

      if (complaintSubIssues && activePart) {
        complaintSubIssues.innerHTML = activePart.subIssues
          .map((issue) => {
            const isSel = selectedSubIssues.has(issue);
            return `
              <label class="choice-pill ${isSel ? 'selected' : ''}">
                <input type="checkbox" value="${escapeHtml(issue)}" ${isSel ? 'checked' : ''}>
                <span>${escapeHtml(issue)}</span>
              </label>
            `;
          })
          .join('');
      }
    }

    if (topicTabsEl) {
      topicTabsEl.addEventListener('click', (e) => {
        const tab = e.target.closest('.topic-tab');
        if (!tab) return;
        activeTopic = tab.dataset.topic || 'komplain';
        activePartIndex = 0;
        selectedSubIssues.clear();
        topicTabsEl.querySelectorAll('.topic-tab').forEach((btn) => {
          const active = btn === tab;
          btn.classList.toggle('active', active);
          btn.setAttribute('aria-selected', String(active));
        });
        renderPartsAndSubIssues();
      });
    }

    if (pickerCatFilters) {
      pickerCatFilters.addEventListener('click', (e) => {
        const btn = e.target.closest('.picker-cat-btn');
        if (!btn) return;
        pickerCategory = btn.dataset.cat || 'semua';
        pickerCatFilters.querySelectorAll('.picker-cat-btn').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderPickerGrid();
      });
    }

    if (pickerProductGrid) {
      pickerProductGrid.addEventListener('click', (e) => {
        const card = e.target.closest('[data-pick-id]');
        if (!card) return;
        const id = card.dataset.pickId;
        const idx = selectedComplaintProducts.findIndex((p) => p.id === id);
        if (idx >= 0) {
          selectedComplaintProducts.splice(idx, 1);
        } else {
          const found = PRODUCTS.find((p) => p.id === id);
          if (found) selectedComplaintProducts.push(found);
        }
        renderPickerGrid();
      });
    }

    if (pickerSelectedTags) {
      pickerSelectedTags.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-unpick-id]');
        if (!btn) return;
        const id = btn.dataset.unpickId;
        selectedComplaintProducts = selectedComplaintProducts.filter((p) => p.id !== id);
        renderPickerGrid();
      });
    }

    if (clearPickerBtn) {
      clearPickerBtn.addEventListener('click', () => {
        selectedComplaintProducts = [];
        renderPickerGrid();
      });
    }

    if (complaintPartPills) {
      complaintPartPills.addEventListener('click', (e) => {
        const pill = e.target.closest('[data-part-idx]');
        if (!pill) return;
        activePartIndex = Number(pill.dataset.partIdx || 0);
        selectedSubIssues.clear();
        renderPartsAndSubIssues();
      });
    }

    if (complaintSubIssues) {
      complaintSubIssues.addEventListener('change', (e) => {
        const input = e.target;
        if (!input || input.type !== 'checkbox') return;
        if (input.checked) {
          selectedSubIssues.add(input.value);
        } else {
          selectedSubIssues.delete(input.value);
        }
        const label = input.closest('.choice-pill');
        if (label) label.classList.toggle('selected', input.checked);
      });
    }

    if (cpRatingGroup) {
      cpRatingGroup.addEventListener('click', (e) => {
        const star = e.target.closest('.star-btn');
        if (!star) return;
        cpRating = Number(star.dataset.rating || 4);
        cpRatingGroup.querySelectorAll('.star-btn').forEach((btn) => {
          btn.classList.toggle('active', Number(btn.dataset.rating) <= cpRating);
        });
        if (cpRatingText) cpRatingText.textContent = ratingLabels[cpRating];
      });
    }

    unifiedComplaintForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const cfg = TOPIC_CONFIG[activeTopic] || TOPIC_CONFIG.komplain;
      const activePart = cfg.parts[activePartIndex];
      const name = document.getElementById('cpName').value.trim();
      const contact = document.getElementById('cpContact').value.trim();
      const orderCode = document.getElementById('cpOrderCode').value.trim();
      const message = document.getElementById('cpMessage').value.trim();

      const now = new Date();
      const ticketCode = `SZ-TKT-${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`;
      const subList = Array.from(selectedSubIssues);

      const productLines = selectedComplaintProducts.length
        ? [
            `*Produk Terpilih (${selectedComplaintProducts.length}):*`,
            ...selectedComplaintProducts.map(
              (p, i) => `${i + 1}. ${p.name} (${formatRupiah(p.price)})`
            )
          ]
        : [];

      const lines = [
        `Halo *SportZone*, laporan baru dengan nomor tiket *#${ticketCode}*:`,
        '',
        `*Topik Layanan:* ${cfg.label}`,
        `*Bagian:* ${activePart ? activePart.label : '-'}`,
        ...(subList.length ? [`*Detail Poin:* ${subList.join(', ')}`] : []),
        ...productLines,
        ...(orderCode ? [`*Kode Pesanan:* ${orderCode}`] : []),
        `*Penilaian Kepuasan:* ${ratingLabels[cpRating]}`,
        `*Pelapor:* ${name}`,
        `*Kontak:* ${contact}`,
        '',
        '*Detail Laporan:*',
        message
      ];

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

      try {
        const history = JSON.parse(localStorage.getItem('sportzone_feedback_history') || '[]');
        history.unshift({
          ticketCode,
          topic: cfg.label,
          part: activePart ? activePart.label : '',
          subIssues: subList,
          products: selectedComplaintProducts.map((p) => p.name),
          rating: cpRating,
          orderCode: orderCode || null,
          name,
          contact,
          message,
          createdAt: now.toLocaleString('id-ID')
        });
        localStorage.setItem('sportzone_feedback_history', JSON.stringify(history.slice(0, 15)));
      } catch {
        // Abaikan jika storage dibatasi
      }

      if (ticketConfirmBox) {
        const prodSummary = selectedComplaintProducts
          .map((p) => `${escapeHtml(p.name)} (${formatRupiah(p.price)})`)
          .join(', ');

        ticketConfirmBox.innerHTML = `
          <div class="co-success-icon">✓</div>
          <span class="guarantee-pill">TIKET RESMI #${escapeHtml(ticketCode)}</span>
          <h3>Laporan Anda Berhasil Dicatat</h3>
          <p>Admin SportZone akan meninjau laporan Anda maksimal dalam 1×24 jam. Klik tombol di bawah jika WhatsApp belum terbuka otomatis.</p>
          <div class="co-invoice-box">
            <div class="invoice-meta-grid">
              <div><small>Nomor Tiket</small><strong>#${escapeHtml(ticketCode)}</strong></div>
              <div><small>Topik Layanan</small><strong>${escapeHtml(cfg.label)}</strong></div>
              <div><small>Bagian</small><strong>${escapeHtml(activePart ? activePart.label : '-')}</strong></div>
              <div><small>Pelapor</small><strong>${escapeHtml(name)} (${escapeHtml(contact)})</strong></div>
              ${subList.length ? `<div class="invoice-span-2"><small>Poin Spesifik</small><strong>${escapeHtml(subList.join(', '))}</strong></div>` : ''}
              ${selectedComplaintProducts.length ? `<div class="invoice-span-2"><small>Produk Dipilih (${selectedComplaintProducts.length})</small><strong>${prodSummary}</strong></div>` : ''}
              <div class="invoice-span-2"><small>Detail Laporan</small><strong>${escapeHtml(message)}</strong></div>
            </div>
          </div>
          <div class="co-success-actions">
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">Kirim via WhatsApp</a>
            <button type="button" class="btn btn-white co-border-btn" id="resetUnifiedTicketBtn">Buat Laporan Baru</button>
          </div>
        `;

        const resetBtn = document.getElementById('resetUnifiedTicketBtn');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            unifiedComplaintForm.reset();
            selectedComplaintProducts = [];
            selectedSubIssues.clear();
            cpRating = 4;
            if (cpRatingGroup) {
              cpRatingGroup.querySelectorAll('.star-btn').forEach((btn) => {
                btn.classList.toggle('active', Number(btn.dataset.rating) <= 4);
              });
            }
            if (cpRatingText) cpRatingText.textContent = ratingLabels[4];
            renderPickerGrid();
            renderPartsAndSubIssues();
            ticketConfirmBox.style.display = 'none';
            unifiedComplaintForm.style.display = 'block';
          });
        }

        unifiedComplaintForm.style.display = 'none';
        ticketConfirmBox.style.display = 'block';
      }

      showToast(`Tiket #${ticketCode} siap dikirim ke WhatsApp SportZone.`);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });

    renderPickerGrid();
    renderPartsAndSubIssues();
  }

  // Initial render
  renderProducts();
  renderProductDetail();
  renderBlogArchive();
  renderCart();
})();
