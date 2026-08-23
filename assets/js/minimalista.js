/*
 * JavaScript para el diseño minimalista - hmartinez.info
 * Funcionalidad del menú móvil y navegación suave
 */

document.addEventListener('DOMContentLoaded', function() {
    
    // ===== ELEMENTOS DEL DOM =====
    const menuToggle = document.getElementById('menuToggle');
    const navMobile = document.getElementById('navMobile');
    const navLinks = document.querySelectorAll('.nav-mobile a, .nav-desktop a');
    const header = document.querySelector('.header-minimal');
    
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
    
    // ===== HEADER SCROLL EFFECT =====
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (header) {
            // Cambiar opacidad del header basado en scroll
            if (scrollTop > 100) {
                header.style.background = 'rgba(10, 10, 10, 0.98)';
            } else {
                header.style.background = 'rgba(10, 10, 10, 0.95)';
            }
        }
        
        lastScrollTop = scrollTop;
    });
    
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
    
    // ===== ANIMACIONES AL SCROLL (OPCIONAL) =====
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observar elementos para animaciones
    const animatedElements = document.querySelectorAll('.cert-card, .exp-card, .contact-method');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // ===== SMOOTH SCROLL POLYFILL PARA NAVEGADORES ANTIGUOS =====
    if (!('scrollBehavior' in document.documentElement.style)) {
        // Implementación básica de smooth scroll para navegadores antiguos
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
    
    console.log('🚀 Diseño minimalista cargado correctamente');
});