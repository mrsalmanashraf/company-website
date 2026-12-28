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
        const movement = currentY - lastY;
        if (movement > 5 && currentY > header.offsetHeight) {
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
