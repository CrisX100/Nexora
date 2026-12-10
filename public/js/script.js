/* =========================================================
   script.js
   1) Modo oscuro  2) Boton volver arriba  3) Aparicion al hacer scroll
   Se carga en el <head> (sin defer) para aplicar el tema antes de
   que se dibuje la pagina y evitar un parpadeo blanco.
   ========================================================= */

var root = document.documentElement;

/* ---------- Tema: se aplica de inmediato ---------- */
(function () {
    var saved = null;
    try {
        saved = localStorage.getItem('theme');
    } catch (e) {}

    // Si el visitante nunca eligio, se usa la preferencia de su sistema
    if (!saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        saved = 'dark';
    }
    if (saved === 'dark' || saved === 'light') {
        root.setAttribute('data-theme', saved);
    }
})();

function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/* ---------- 1) Modo oscuro ---------- */
function setupThemeToggle() {
    var list = document.querySelector('header nav ul');
    if (!list) return;

    var item = document.createElement('li');
    item.className = 'theme-toggle-item';

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.innerHTML =
        '<svg class="tt-moon" viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' +
        '<svg class="tt-sun" viewBox="0 0 24 24" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="4"/>' +
        '<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

    function refreshLabel() {
        var label = currentTheme() === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
        button.setAttribute('aria-label', label);
        button.setAttribute('title', label);
    }

    button.addEventListener('click', function () {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try {
            localStorage.setItem('theme', next);
        } catch (e) {}
        refreshLabel();
    });

    refreshLabel();
    item.appendChild(button);
    list.appendChild(item);
}

/* ---------- 2) Boton volver arriba ---------- */
function setupBackToTop() {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'back-to-top';
    button.setAttribute('aria-label', 'Volver arriba');
    button.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>';
    document.body.appendChild(button);

    var ticking = false;

    function update() {
        button.classList.toggle('show', window.scrollY > 400);
        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            window.requestAnimationFrame(update);
            ticking = true;
        }
    }, { passive: true });

    button.addEventListener('click', function () {
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });

    update();
}

/* ---------- 3) Aparicion al hacer scroll ---------- */
function setupReveal() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Elementos que aparecen con animacion. Agrega o quita selectores aqui.
    var selector = [
        '.page-title',
        '.stat',
        '.card',
        '.testimonial',
        '.contact-card',
        '.feature img',
        '.feature-text',
        '.table-wrap',
        '.faq details',
        '.social-links',
        '.cta',
        'main section:not(.cta) > h2'
    ].join(', ');

    var elements = document.querySelectorAll(selector);

    elements.forEach(function (el) {
        // Retraso escalonado entre hermanos (tarjetas que entran una tras otra)
        var siblings = Array.prototype.filter.call(el.parentElement.children, function (child) {
            return child.matches(selector);
        });
        var index = siblings.indexOf(el);
        el.style.transitionDelay = (Math.min(index, 4) * 0.1) + 's';
        el.classList.add('reveal');
    });

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;

            var el = entry.target;
            el.classList.add('visible');
            observer.unobserve(el);

            // Al terminar, se limpia para no interferir con los efectos hover
            setTimeout(function () {
                el.classList.remove('reveal', 'visible');
                el.style.transitionDelay = '';
            }, 1200);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elements.forEach(function (el) {
        observer.observe(el);
    });
}

document.addEventListener('DOMContentLoaded', function () {
    setupThemeToggle();
    setupBackToTop();
    setupReveal();
});
