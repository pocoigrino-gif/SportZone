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

  // Separated Kritik, Saran, & Komplain Forms (contact.html)
  const feedbackProductGrid = document.getElementById('feedbackProductGrid');
  const feedbackSelectedBanner = document.getElementById('feedbackSelectedBanner');
  let selectedFeedbackProducts = [];

  function renderFeedbackProducts() {
    if (!feedbackProductGrid) return;
    feedbackProductGrid.innerHTML = PRODUCTS.map((prod) => {
      const isSelected = selectedFeedbackProducts.some((item) => item.id === prod.id);
      return `
        <div class="fb-prod-card ${isSelected ? 'selected' : ''}" data-fb-prod-id="${prod.id}">
          <div class="fb-prod-media">
            <img src="${prod.image}" alt="${escapeHtml(prod.name)}" loading="lazy">
          </div>
          <div class="fb-prod-info">
            <span class="fb-prod-cat">${escapeHtml(prod.categoryLabel)}</span>
            <div class="fb-prod-name">${escapeHtml(prod.name)}</div>
            <div class="fb-prod-price">${formatRupiah(prod.price)}</div>
            <button type="button" class="fb-prod-btn">${isSelected ? '✓ Dipilih' : 'Pilih Produk'}</button>
          </div>
        </div>
      `;
    }).join('');

    if (feedbackSelectedBanner) {
      if (selectedFeedbackProducts.length) {
        const chipsHtml = selectedFeedbackProducts
          .map(
            (prod) => `
            <div class="fb-sel-chip">
              <img src="${prod.image}" alt="${escapeHtml(prod.name)}">
              <div>
                <strong>${escapeHtml(prod.name)}</strong>
                <span>${formatRupiah(prod.price)}</span>
              </div>
              <button type="button" class="fb-sel-remove" data-fb-remove-id="${prod.id}" aria-label="Hapus ${escapeHtml(prod.name)}">&times;</button>
            </div>
          `
          )
          .join('');

        feedbackSelectedBanner.style.display = 'block';
        feedbackSelectedBanner.innerHTML = `
          <div class="fb-sel-header">
            <small>Produk yang dipilih untuk dikomplain (${selectedFeedbackProducts.length} produk):</small>
            <button type="button" class="text-link-btn fb-sel-clear" id="fbClearProdBtn">Batalkan Semua</button>
          </div>
          <div class="fb-sel-chips">${chipsHtml}</div>
        `;
      } else {
        feedbackSelectedBanner.style.display = 'none';
        feedbackSelectedBanner.innerHTML = '';
      }
    }
  }

  if (feedbackProductGrid) {
    feedbackProductGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-fb-prod-id]');
      if (!card) return;
      const id = card.dataset.fbProdId;
      const existingIdx = selectedFeedbackProducts.findIndex((p) => p.id === id);
      if (existingIdx >= 0) {
        selectedFeedbackProducts.splice(existingIdx, 1);
      } else {
        const found = PRODUCTS.find((p) => p.id === id);
        if (found) selectedFeedbackProducts.push(found);
      }
      renderFeedbackProducts();
    });
    renderFeedbackProducts();
  }

  if (feedbackSelectedBanner) {
    feedbackSelectedBanner.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-fb-remove-id]');
      if (removeBtn) {
        const id = removeBtn.dataset.fbRemoveId;
        selectedFeedbackProducts = selectedFeedbackProducts.filter((p) => p.id !== id);
        renderFeedbackProducts();
        return;
      }
      if (e.target.closest('#fbClearProdBtn')) {
        selectedFeedbackProducts = [];
        renderFeedbackProducts();
      }
    });
  }

  function wirePillSelection(container) {
    if (!container) return;
    container.addEventListener('change', () => {
      container.querySelectorAll('.choice-pill').forEach((pill) => {
        const input = pill.querySelector('input');
        pill.classList.toggle('selected', Boolean(input && input.checked));
      });
    });
  }

  function initFeedbackForm(cfg) {
    const form = document.getElementById(cfg.formId);
    const confirmBox = document.getElementById(cfg.confirmId);
    const targetsGroup = document.getElementById(cfg.targetsGroupId);
    if (!form) return;

    wirePillSelection(targetsGroup);
    const priorityGroup = cfg.priorityGroupId ? document.getElementById(cfg.priorityGroupId) : null;
    wirePillSelection(priorityGroup);

    let currentRating = cfg.defaultRating || 3;
    const ratingLabels = {
      1: '1 / 5 (Sangat Kurang)',
      2: '2 / 5 (Kurang)',
      3: '3 / 5 (Cukup)',
      4: '4 / 5 (Baik)',
      5: '5 / 5 (Sangat Puas)'
    };

    const ratingGroup = cfg.ratingGroupId ? document.getElementById(cfg.ratingGroupId) : null;
    const ratingText = cfg.ratingTextId ? document.getElementById(cfg.ratingTextId) : null;
    if (ratingGroup) {
      ratingGroup.addEventListener('click', (e) => {
        const star = e.target.closest('.star-btn');
        if (!star) return;
        currentRating = Number(star.dataset.rating || 3);
        ratingGroup.querySelectorAll('.star-btn').forEach((btn) => {
          btn.classList.toggle('active', Number(btn.dataset.rating) <= currentRating);
        });
        if (ratingText) ratingText.textContent = ratingLabels[currentRating];
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const checkedTargets = Array.from(
        form.querySelectorAll('input[name="target"]:checked')
      ).map((el) => el.value);

      if (!checkedTargets.length) {
        showToast(`Pilih minimal 1 topik ${cfg.kind.toLowerCase()} terlebih dahulu.`);
        return;
      }

      const name = document.getElementById(cfg.nameId).value.trim() || 'Anonim';
      const contact = document.getElementById(cfg.contactId).value.trim();
      const message = document.getElementById(cfg.messageId).value.trim();
      const orderCode = cfg.orderCodeId ? document.getElementById(cfg.orderCodeId).value.trim() : '';
      const priorityEl = priorityGroup ? priorityGroup.querySelector('input:checked') : null;
      const priority = priorityEl ? priorityEl.value : '';

      const productLines =
        cfg.includeProducts && selectedFeedbackProducts.length
          ? [
              `*Produk Dikomplain (${selectedFeedbackProducts.length}):*`,
              ...selectedFeedbackProducts.map(
                (p, idx) => `${idx + 1}. ${p.name} (${formatRupiah(p.price)})`
              )
            ]
          : [];

      const lines = [
        `Halo *SportZone*, berikut *${cfg.kind}* dari pelanggan:`,
        '',
        ...productLines,
        ...(orderCode ? [`*Kode Pesanan:* ${orderCode}`] : []),
        `*${cfg.targetLabel}:* ${checkedTargets.join(', ')}`,
        ...(ratingGroup ? [`*Rating Kepuasan:* ${ratingLabels[currentRating]}`] : []),
        ...(priority ? [`*Prioritas Saran:* ${priority}`] : []),
        `*Pengirim:* ${name}`,
        ...(contact ? [`*Kontak Balasan:* ${contact}`] : []),
        '',
        `*Isi ${cfg.kind}:*`,
        message
      ];

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

      try {
        const history = JSON.parse(localStorage.getItem('sportzone_feedback_history') || '[]');
        history.unshift({
          kind: cfg.kind,
          products: cfg.includeProducts ? selectedFeedbackProducts.map((p) => p.name) : [],
          targets: checkedTargets,
          rating: ratingGroup ? currentRating : null,
          priority: priority || null,
          orderCode: orderCode || null,
          name,
          message,
          createdAt: new Date().toLocaleString('id-ID')
        });
        localStorage.setItem('sportzone_feedback_history', JSON.stringify(history.slice(0, 15)));
      } catch {
        // Abaikan jika storage dibatasi
      }

      if (confirmBox) {
        const selectedProdText = selectedFeedbackProducts
          .map((p) => `${escapeHtml(p.name)} (${formatRupiah(p.price)})`)
          .join(', ');

        confirmBox.innerHTML = `
          <div class="co-success-icon">✓</div>
          <h3>Terima Kasih! ${escapeHtml(cfg.kind)} Anda Siap Dikirim</h3>
          <p>Ringkasan ${escapeHtml(cfg.kind.toLowerCase())} sudah disusun rapi untuk tim SportZone:</p>
          <div class="co-invoice-box">
            <div class="invoice-meta-grid">
              <div><small>Formulir</small><strong>${escapeHtml(cfg.kind)}</strong></div>
              <div><small>Pengirim</small><strong>${escapeHtml(name)}</strong></div>
              ${ratingGroup ? `<div><small>Penilaian</small><strong>${escapeHtml(ratingLabels[currentRating])}</strong></div>` : ''}
              ${priority ? `<div><small>Prioritas</small><strong>${escapeHtml(priority)}</strong></div>` : ''}
              ${orderCode ? `<div><small>Kode Pesanan</small><strong>${escapeHtml(orderCode)}</strong></div>` : ''}
              <div class="invoice-span-2"><small>${escapeHtml(cfg.targetLabel)}</small><strong>${escapeHtml(checkedTargets.join(', '))}</strong></div>
              ${cfg.includeProducts && selectedFeedbackProducts.length ? `<div class="invoice-span-2"><small>Produk Dikomplain (${selectedFeedbackProducts.length})</small><strong>${selectedProdText}</strong></div>` : ''}
              <div class="invoice-span-2"><small>Detail ${escapeHtml(cfg.kind)}</small><strong>${escapeHtml(message)}</strong></div>
            </div>
          </div>
          <div class="co-success-actions">
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">Kirim via WhatsApp</a>
            <button type="button" class="btn btn-white co-border-btn" data-reset-form="${cfg.formId}">Kirim ${escapeHtml(cfg.kind)} Lain</button>
          </div>
        `;

        const resetBtn = confirmBox.querySelector(`[data-reset-form="${cfg.formId}"]`);
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            form.reset();
            form.querySelectorAll('.choice-pill').forEach((pill) => {
              const input = pill.querySelector('input');
              pill.classList.toggle('selected', Boolean(input && input.checked));
            });
            if (ratingGroup) {
              currentRating = cfg.defaultRating || 3;
              ratingGroup.querySelectorAll('.star-btn').forEach((btn) => {
                btn.classList.toggle('active', Number(btn.dataset.rating) <= currentRating);
              });
              if (ratingText) ratingText.textContent = ratingLabels[currentRating];
            }
            if (cfg.includeProducts) {
              selectedFeedbackProducts = [];
              renderFeedbackProducts();
            }
            confirmBox.style.display = 'none';
            form.style.display = 'block';
          });
        }

        form.style.display = 'none';
        confirmBox.style.display = 'block';
      }

      showToast(`${cfg.kind} Anda siap dikirim ke WhatsApp SportZone.`);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  initFeedbackForm({
    formId: 'formKritik',
    confirmId: 'confirmKritik',
    targetsGroupId: 'kritikTargetsGroup',
    ratingGroupId: 'kritikRatingGroup',
    ratingTextId: 'kritikRatingText',
    defaultRating: 3,
    nameId: 'kritikName',
    contactId: 'kritikContact',
    messageId: 'kritikMessage',
    kind: 'Kritik',
    targetLabel: 'Bagian yang Dikritik',
    includeProducts: false
  });

  initFeedbackForm({
    formId: 'formSaran',
    confirmId: 'confirmSaran',
    targetsGroupId: 'saranTargetsGroup',
    priorityGroupId: 'saranPriorityGroup',
    nameId: 'saranName',
    contactId: 'saranContact',
    messageId: 'saranMessage',
    kind: 'Saran',
    targetLabel: 'Topik Saran',
    includeProducts: false
  });

  initFeedbackForm({
    formId: 'formKomplain',
    confirmId: 'confirmKomplain',
    targetsGroupId: 'komplainTargetsGroup',
    orderCodeId: 'komplainOrderCode',
    nameId: 'komplainName',
    contactId: 'komplainContact',
    messageId: 'komplainMessage',
    kind: 'Komplain',
    targetLabel: 'Masalah Komplain',
    includeProducts: true
  });

  // Initial render
  renderProducts();
  renderProductDetail();
  renderBlogArchive();
  renderCart();
})();
