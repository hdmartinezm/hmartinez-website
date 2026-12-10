/*
 * JavaScript para el diseño minimalista - hmartinez.info
 * Funcionalidad del menú móvil, tema, y animaciones
 */

document.addEventListener('DOMContentLoaded', function() {

    // ===== ELEMENTOS DEL DOM =====
    const menuToggle = document.getElementById('menuToggle');
    const navMobile = document.getElementById('navMobile');
    const navLinks = document.querySelectorAll('.nav-mobile a, .nav-desktop a');
    const header = document.querySelector('.header-minimal');
    const themeToggle = document.getElementById('themeToggle');

    // ===== THEME TOGGLE =====
    function initTheme() {
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else if (!prefersDark) {
            document.documentElement.setAttribute('data-theme', 'light');
        }
        // Default is dark (no attribute needed)
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';

        if (newTheme === 'dark') {
            document.documentElement.removeAttribute('data-theme');
        } else {
            document.documentElement.setAttribute('data-theme', newTheme);
        }

        localStorage.setItem('theme', newTheme);
    }

    // Initialize theme on load
    initTheme();

    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
            if (e.matches) {
                document.documentElement.removeAttribute('data-theme');
            } else {
                document.documentElement.setAttribute('data-theme', 'light');
            }
        }
    });

    // ===== TOGGLE MENÚ MÓVIL =====
    if (menuToggle && navMobile) {
        menuToggle.addEventListener('click', function() {
            menuToggle.classList.toggle('active');
            navMobile.classList.toggle('active');

            // Prevenir scroll del body cuando el menú está abierto
            if (navMobile.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
    }

    // ===== CERRAR MENÚ MÓVIL =====
    window.closeMenu = function() {
        if (menuToggle && navMobile) {
            menuToggle.classList.remove('active');
            navMobile.classList.remove('active');
            document.body.style.overflow = '';
        }
    };

    // ===== NAVEGACIÓN SUAVE =====
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');

            // Solo aplicar scroll suave a enlaces internos
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);

                if (targetElement) {
                    const headerHeight = header ? header.offsetHeight : 80;
                    const targetPosition = targetElement.offsetTop - headerHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    // Cerrar menú móvil si está abierto
                    closeMenu();
                }
            }
        });
    });

    // ===== ENHANCED GLASS NAV EFFECT =====
    let lastScrollTop = 0;

    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (header) {
            if (scrollTop > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        lastScrollTop = scrollTop;
    }, { passive: true });

    // ===== CERRAR MENÚ AL HACER CLICK FUERA =====
    document.addEventListener('click', function(e) {
        if (navMobile && navMobile.classList.contains('active')) {
            if (!navMobile.contains(e.target) && !menuToggle.contains(e.target)) {
                closeMenu();
            }
        }
    });

    // ===== CERRAR MENÚ CON ESCAPE =====
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && navMobile && navMobile.classList.contains('active')) {
            closeMenu();
        }
    });

    // ===== SCROLL ANIMATIONS (Intersection Observer) =====
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion) {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // Optional: unobserve after animation
                    // observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Observe sections with animate-on-scroll class
        const animatedSections = document.querySelectorAll('.animate-on-scroll');
        animatedSections.forEach(el => observer.observe(el));

        // Observe cards with stagger effect
        const cardObserver = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Add visible class with stagger delay already in CSS
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

        const cards = document.querySelectorAll('.cert-card, .exp-card, .talk-card');
        cards.forEach(card => cardObserver.observe(card));

        // Contact methods animation
        const contactMethods = document.querySelectorAll('.contact-method');
        contactMethods.forEach((el, index) => {
            el.style.opacity = '0';
            el.style.transform = 'translateX(-20px)';
            el.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
        });

        const contactObserver = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateX(0)';
                }
            });
        }, { threshold: 0.1 });

        contactMethods.forEach(el => contactObserver.observe(el));
    }

    // ===== SMOOTH SCROLL POLYFILL PARA NAVEGADORES ANTIGUOS =====
    if (!('scrollBehavior' in document.documentElement.style)) {
        window.smoothScrollTo = function(target, duration = 800) {
            const start = window.pageYOffset;
            const distance = target - start;
            let startTime = null;

            function animation(currentTime) {
                if (startTime === null) startTime = currentTime;
                const timeElapsed = currentTime - startTime;
                const run = ease(timeElapsed, start, distance, duration);
                window.scrollTo(0, run);
                if (timeElapsed < duration) requestAnimationFrame(animation);
            }

            function ease(t, b, c, d) {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t + b;
                t--;
                return -c / 2 * (t * (t - 2) - 1) + b;
            }

            requestAnimationFrame(animation);
        };
    }

    console.log('Sitio cargado correctamente');
});
