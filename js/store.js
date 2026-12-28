/* ==========================================================================
   Theme Management (Shared localStorage key: 'company-theme')
   ========================================================================== */
(function initTheme() {
    const STORAGE_KEY = 'company-theme';
    const root = document.documentElement;
    const toggleBtn = document.getElementById('theme-toggle');
    const toggleText = toggleBtn ? toggleBtn.querySelector('.theme-toggle-text') : null;

    function getSavedTheme() {
        try {
            const value = window.localStorage.getItem(STORAGE_KEY);
            return value === 'dark' || value === 'light' ? value : null;
        } catch (err) {
            return null;
        }
    }

    function saveTheme(theme) {
        try {
            window.localStorage.setItem(STORAGE_KEY, theme);
        } catch (err) {
            // Ignore storage errors (e.g. restricted privacy mode)
        }
    }

    function getSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    function applyTheme(theme) {
        const isDark = theme === 'dark';
        root.setAttribute('data-theme', theme);

        if (toggleBtn) {
            toggleBtn.setAttribute('aria-pressed', String(isDark));
            toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
        }

        if (toggleText) {
            toggleText.textContent = isDark ? 'Light' : 'Dark';
            toggleText.setAttribute('data-i18n', isDark ? 'theme.light' : 'theme.dark');
        }
    }

    const initialTheme = getSavedTheme() || getSystemTheme();
    applyTheme(initialTheme);

    if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
            const currentTheme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme);
            saveTheme(nextTheme);
        });
    }

    window.addEventListener('storage', function (event) {
        if (event.key === STORAGE_KEY && (event.newValue === 'light' || event.newValue === 'dark')) {
            applyTheme(event.newValue);
        }
    });
})();

/* Header: hide while scrolling down, show while scrolling up */
(function initHeaderScrollBehavior() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    let lastY = window.scrollY;
    let ticking = false;

    function updateHeader() {
        const currentY = window.scrollY;
        const headerHeight = header.offsetHeight;
        const movement = currentY - lastY;

        if (movement > 5 && currentY > headerHeight) {
            header.classList.add('header-hidden');
        } else if (movement < -5 || currentY < 10) {
            header.classList.remove('header-hidden');
        }

        lastY = currentY;
        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            window.requestAnimationFrame(updateHeader);
            ticking = true;
        }
    }, { passive: true });
})();

/* E-Store: search, category, sort, view toggle, cart counter, pagination, dialogs */
(function initEstoreControls() {
    const section = document.querySelector('.estore-products');
    if (!section) return;

    const searchInput = section.querySelector('#estore-product-search');
    const categorySelect = section.querySelector('#estore-category');
    const sortSelect = section.querySelector('#estore-sort');
    const grid = section.querySelector('#estore-product-grid');
    const noResults = section.querySelector('#estore-no-results');
    const viewButtons = Array.from(section.querySelectorAll('.estore-view-btn'));
    const pageButtons = Array.from(section.querySelectorAll('.estore-page-btn[data-page]'));
    const cartBtn = section.querySelector('#estore-cart-btn');
    const cartCount = section.querySelector('#estore-cart-count');
    const cartDialog = document.getElementById('estore-cart-dialog');
    const cartClose = document.getElementById('estore-cart-close');
    const cartBody = document.getElementById('estore-cart-dialog-body');
    const productDialog = document.getElementById('estore-product-dialog');
    const productClose = document.getElementById('estore-product-close');

    const cards = grid ? Array.from(grid.querySelectorAll('.estore-product-card')) : [];
    let activeCategory = 'all';
    let activeSort = 'default';
    let activePage = 1;
    const pageCount = 3; // UI placeholder: 3 products currently map to page 1
    let cartItems = 0;

    function visibleCards() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        return cards.filter(function (card) {
            const categoryMatch = activeCategory === 'all' || card.dataset.category === activeCategory;
            const searchableText = (card.dataset.search || card.textContent).toLowerCase();
            const searchMatch = !query || searchableText.includes(query);
            return categoryMatch && searchMatch;
        });
    }

    function sortCards(list) {
        const sorted = list.slice();
        if (activeSort === 'price-asc') {
            sorted.sort(function (a, b) { return Number(a.dataset.price) - Number(b.dataset.price); });
        } else if (activeSort === 'price-desc') {
            sorted.sort(function (a, b) { return Number(b.dataset.price) - Number(a.dataset.price); });
        }
        return sorted;
    }

    function render() {
        const matches = sortCards(visibleCards());
        const showMatches = activePage === 1;

        cards.forEach(function (card) { card.hidden = true; });
        if (showMatches) {
            matches.forEach(function (card) {
                card.hidden = false;
                grid.appendChild(card);
            });
        }

        if (noResults) {
            const empty = matches.length === 0 || !showMatches;
            noResults.hidden = !empty;
            noResults.textContent = !showMatches && matches.length > 0
                ? 'More products will appear on this page in a future update.'
                : 'No products match your search.';
        }

        pageButtons.forEach(function (btn) {
            const p = btn.dataset.page;
            const isNum = p !== 'prev' && p !== 'next';
            const num = isNum ? Number(p) : null;
            const active = isNum && num === activePage;
            btn.classList.toggle('is-active', active);
            if (active) btn.setAttribute('aria-current', 'page');
            else btn.removeAttribute('aria-current');
        });
    }

    function setView(view) {
        if (!grid) return;
        const isList = view === 'list';
        grid.classList.toggle('is-list', isList);
        viewButtons.forEach(function (btn) {
            const active = btn.dataset.view === view;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
    }

    function openDialog(dialog) {
        if (!dialog) return;
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
    }
    function closeDialog(dialog) {
        if (!dialog) return;
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
    }

    if (searchInput) searchInput.addEventListener('input', function () { activePage = 1; render(); });
    if (categorySelect) categorySelect.addEventListener('change', function () { activeCategory = categorySelect.value || 'all'; activePage = 1; render(); });
    if (sortSelect) sortSelect.addEventListener('change', function () { activeSort = sortSelect.value || 'default'; render(); });

    viewButtons.forEach(function (btn) {
        btn.addEventListener('click', function () { setView(btn.dataset.view || 'grid'); });
    });

    pageButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            const p = btn.dataset.page;
            if (p === 'prev') activePage = Math.max(1, activePage - 1);
            else if (p === 'next') activePage = Math.min(pageCount, activePage + 1);
            else activePage = Number(p);
            render();
        });
    });

    section.addEventListener('click', function (event) {
        const addBtn = event.target.closest('.estore-add-cart-btn');
        if (addBtn) {
            cartItems += 1;
            if (cartCount) cartCount.textContent = String(cartItems);
            const name = addBtn.getAttribute('data-product') || 'Product';
            if (cartBody) {
                cartBody.innerHTML = '<p><strong>' + cartItems + '</strong> item(s) in cart.</p><p>Last added: ' + name.replace(/</g, '&lt;') + '.</p><p class="estore-empty-state">Checkout is not available in this portfolio demo.</p>';
            }
            addBtn.textContent = 'Added';
            window.setTimeout(function () { addBtn.textContent = 'Add to cart'; }, 900);
        }
    });

    if (cartBtn) cartBtn.addEventListener('click', function () {
        openDialog(cartDialog);
    });
    if (cartClose) cartClose.addEventListener('click', function () { closeDialog(cartDialog); });
    if (productClose) productClose.addEventListener('click', function () { closeDialog(productDialog); });

    [cartDialog, productDialog].forEach(function (dialog) {
        if (!dialog) return;
        dialog.addEventListener('click', function (event) {
            if (event.target === dialog) closeDialog(dialog);
        });
    });

    render();
})();
