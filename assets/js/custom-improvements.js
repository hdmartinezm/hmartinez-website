// Mejoras JavaScript para hmartinez.info - Tema Dark Moderno

document.addEventListener('DOMContentLoaded', function() {
    
    // Indicador de progreso de scroll mejorado
    function createScrollIndicator() {
        const scrollIndicator = document.createElement('div');
        scrollIndicator.className = 'scroll-indicator';
        document.body.appendChild(scrollIndicator);
        
        window.addEventListener('scroll', function() {
            const scrollTop = window.pageYOffset;
            const docHeight = document.body.offsetHeight - window.innerHeight;
            const scrollPercent = (scrollTop / docHeight) * 100;
            scrollIndicator.style.transform = `scaleX(${scrollPercent / 100})`;
        });
    }
    
    // Efectos de parallax sutiles
    function initParallaxEffects() {
        const banner = document.getElementById('banner');
        if (banner) {
            window.addEventListener('scroll', function() {
                const scrolled = window.pageYOffset;
                const rate = scrolled * -0.5;
                banner.style.transform = `translateY(${rate}px)`;
            });
        }
    }
    
    // Animaciones de entrada mejoradas
    function animateOnScroll() {
        const elements = document.querySelectorAll('.features article, .posts article, .mini-posts article, .stat-item');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }, index * 100); // Animación escalonada
                }
            });
        }, { threshold: 0.1 });
        
        elements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }
    
    // Efectos de hover mejorados para tarjetas
    function enhanceCardEffects() {
        const cards = document.querySelectorAll('.features article, .posts article');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-8px) scale(1.02)';
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0) scale(1)';
            });
        });
    }
    
    // Efectos de typing para el título
    function typewriterEffect() {
        const title = document.querySelector('#banner h1');
        if (title) {
            const text = title.textContent;
            title.textContent = '';
            title.style.borderRight = '2px solid var(--accent-primary)';
            
            let i = 0;
            const timer = setInterval(() => {
                if (i < text.length) {
                    title.textContent += text.charAt(i);
                    i++;
                } else {
                    clearInterval(timer);
                    setTimeout(() => {
                        title.style.borderRight = 'none';
                    }, 1000);
                }
            }, 100);
        }
    }
    
    // Contador animado para estadísticas
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.textContent.replace(/\D/g, ''));
                    const suffix = counter.textContent.replace(/\d/g, '');
                    let current = 0;
                    const increment = target / 50;
                    
                    const timer = setInterval(() => {
                        current += increment;
                        if (current >= target) {
                            counter.textContent = target + suffix;
                            clearInterval(timer);
                        } else {
                            counter.textContent = Math.floor(current) + suffix;
                        }
                    }, 30);
                    
                    observer.unobserve(counter);
                }
            });
        });
        
        counters.forEach(counter => observer.observe(counter));
    }
    
    // Smooth scroll mejorado con easing
    function improveNavigation() {
        const navLinks = document.querySelectorAll('a[href^="#"]');
        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    const offsetTop = targetElement.offsetTop - 80;
                    
                    // Smooth scroll con easing personalizado
                    const startPosition = window.pageYOffset;
                    const distance = offsetTop - startPosition;
                    const duration = 800;
                    let start = null;
                    
                    function animation(currentTime) {
                        if (start === null) start = currentTime;
                        const timeElapsed = currentTime - start;
                        const run = easeInOutQuad(timeElapsed, startPosition, distance, duration);
                        window.scrollTo(0, run);
                        if (timeElapsed < duration) requestAnimationFrame(animation);
                    }
                    
                    function easeInOutQuad(t, b, c, d) {
                        t /= d / 2;
                        if (t < 1) return c / 2 * t * t + b;
                        t--;
                        return -c / 2 * (t * (t - 2) - 1) + b;
                    }
                    
                    requestAnimationFrame(animation);
                }
            });
        });
    }
    
    // Mejora del botón "Leer más/menos" con animaciones
    function improveToggleButton() {
        const toggleButton = document.getElementById('toggle-button');
        const shortText = document.getElementById('short-text');
        const fullText = document.getElementById('full-text');
        
        if (toggleButton && shortText && fullText) {
            toggleButton.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Animación del botón
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = 'scale(1)';
                }, 150);
                
                // Transición suave del texto
                if (fullText.style.display === 'none') {
                    shortText.style.opacity = '0';
                    setTimeout(() => {
                        shortText.style.display = 'none';
                        fullText.style.display = 'block';
                        fullText.style.opacity = '0';
                        setTimeout(() => {
                            fullText.style.opacity = '1';
                        }, 50);
                    }, 300);
                    this.textContent = 'Leer Menos';
                } else {
                    fullText.style.opacity = '0';
                    setTimeout(() => {
                        fullText.style.display = 'none';
                        shortText.style.display = 'block';
                        shortText.style.opacity = '0';
                        setTimeout(() => {
                            shortText.style.opacity = '1';
                        }, 50);
                    }, 300);
                    this.textContent = 'Leer Más';
                }
            });
        }
    }
    
    // Efectos de cursor personalizado (opcional)
    function customCursor() {
        const cursor = document.createElement('div');
        cursor.className = 'custom-cursor';
        cursor.style.cssText = `
            position: fixed;
            width: 20px;
            height: 20px;
            background: var(--accent-primary);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            opacity: 0;
            transition: opacity 0.3s ease, transform 0.1s ease;
        `;
        document.body.appendChild(cursor);
        
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX - 10 + 'px';
            cursor.style.top = e.clientY - 10 + 'px';
            cursor.style.opacity = '0.6';
        });
        
        document.addEventListener('mouseenter', () => {
            cursor.style.opacity = '0.6';
        });
        
        document.addEventListener('mouseleave', () => {
            cursor.style.opacity = '0';
        });
        
        // Efectos especiales en elementos interactivos
        const interactiveElements = document.querySelectorAll('a, button, .button');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.style.transform = 'scale(1.5)';
                cursor.style.background = 'var(--accent-secondary)';
            });
            
            el.addEventListener('mouseleave', () => {
                cursor.style.transform = 'scale(1)';
                cursor.style.background = 'var(--accent-primary)';
            });
        });
    }
    
    // Detección de tema del sistema
    function detectSystemTheme() {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
        
        // El tema ya es dark por defecto, pero podemos agregar variaciones
        if (prefersDark.matches) {
            document.body.classList.add('system-dark');
        }
        
        prefersDark.addEventListener('change', (e) => {
            if (e.matches) {
                document.body.classList.add('system-dark');
            } else {
                document.body.classList.remove('system-dark');
            }
        });
    }
    
    // Tracking de eventos mejorado
    function trackEvents() {
        // Track tiempo en página
        const startTime = Date.now();
        
        window.addEventListener('beforeunload', () => {
            const timeSpent = Math.round((Date.now() - startTime) / 1000);
            if (typeof gtag !== 'undefined') {
                gtag('event', 'page_engagement', {
                    'time_spent': timeSpent,
                    'page_title': document.title
                });
            }
        });
        
        // Track scroll depth
        let maxScroll = 0;
        window.addEventListener('scroll', () => {
            const scrollPercent = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
            if (scrollPercent > maxScroll) {
                maxScroll = scrollPercent;
                if (maxScroll % 25 === 0 && typeof gtag !== 'undefined') {
                    gtag('event', 'scroll_depth', {
                        'scroll_percent': maxScroll
                    });
                }
            }
        });
        
        // Track clicks en elementos importantes
        document.querySelectorAll('.stat-item, .features article, .posts article').forEach((el, index) => {
            el.addEventListener('click', () => {
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'element_interaction', {
                        'element_type': el.className,
                        'element_position': index + 1
                    });
                }
            });
        });
    }
    
    // Inicializar todas las mejoras
    createScrollIndicator();
    initParallaxEffects();
    animateOnScroll();
    enhanceCardEffects();
    // typewriterEffect(); // Descomenta si quieres el efecto de typing
    animateCounters();
    improveNavigation();
    improveToggleButton();
    // customCursor(); // Descomenta si quieres cursor personalizado
    detectSystemTheme();
    trackEvents();
    
    // Mensaje de bienvenida mejorado
    console.log(`
    🌟 ¡Bienvenido al sitio de Hector Martinez!
    
    🎨 Tema Dark Moderno activado
    ⚡ Optimizado para performance
    🚀 AWS Solutions Architect
    
    Tecnologías utilizadas:
    ✅ HTML5 semántico
    ✅ CSS3 con variables personalizadas
    ✅ JavaScript vanilla optimizado
    ✅ Diseño responsive
    ✅ Accesibilidad implementada
    
    ¿Tienes un proyecto en AWS? ¡Conectemos!
    LinkedIn: https://www.linkedin.com/in/hdmartinez/
    `);
});

// Service Worker para PWA (preparado para futuras mejoras)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Comentado por ahora, se puede activar cuando se implemente PWA
        // navigator.serviceWorker.register('/sw.js');
    });
}

// Función global para el toggle (mantener compatibilidad)
function toggleText() {
    const event = new Event('click');
    document.getElementById('toggle-button').dispatchEvent(event);
}