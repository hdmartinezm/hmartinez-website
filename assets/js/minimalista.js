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
    const langToggle = document.getElementById('langToggle');

    // ===== TRANSLATIONS =====
    const translations = {
        es: {
            'hero.greeting': 'Hola, soy',
            'nav.home': 'Inicio',
            'nav.about': 'Sobre Mí',
            'nav.experience': 'Experiencia',
            'nav.talks': 'Talks',
            'nav.services': 'Servicios',
            'nav.videos': 'Videos',
            'nav.contact': 'Contacto',
            'hero.description': 'Transformo ideas en infraestructuras escalables y seguras en la nube. Con más de 10 años de experiencia, ayudo a empresas a adoptar AWS y optimizar sus operaciones digitales.',
            'hero.years': 'Años',
            'hero.certifications': 'Certificaciones',
            'hero.projects': 'Proyectos',
            'hero.cta.services': 'Ver Servicios',
            'hero.cta.connect': 'Conectar',
            'about.title': 'Sobre Mí',
            'about.subtitle': 'Apasionado por la tecnología y la transformación digital',
            'about.text1': 'Como Product Development Manager en Escala24x7, lidero el desarrollo de Cloud EMx, optimizando procesos y reduciendo costos para nuestros clientes. También soy instructor AWS Re/Start y Co-Líder del AWS User Group Monterrey.',
            'about.text2': 'Mi pasión es ayudar a empresas y profesionales a aprovechar el poder de la nube para crear soluciones innovadoras y escalables.',
            'about.cert1': 'Fundamentos sólidos en AWS',
            'about.cert2': 'Diseño de arquitecturas escalables',
            'about.cert3': 'Formación de nuevos talentos',
            'exp.title': 'Experiencia',
            'exp.subtitle': 'Proyectos y logros destacados',
            'exp.emx': 'Producto innovador para servicios administrados en la nube',
            'exp.usergroup': 'Co-Líder de la comunidad tech más activa del norte',
            'exp.speaker': 'Speaker Internacional',
            'exp.speakerDesc': 'Ponencias en eventos nacionales e internacionales',
            'exp.builder': 'Miembro activo compartiendo conocimiento',
            'exp.builderRole': 'AWS Community Builder & Solutions Architect',
            'exp.viewProfile': 'Ver Perfil Builder',
            'talks.title': 'Conferencias & Talks',
            'talks.subtitle': 'Compartiendo conocimiento en eventos y comunidades',
            'talks.conference': 'Conferencia',
            'talks.meetup': 'Meetup',
            'talks.talk1': 'Arquitecturas serverless escalables para startups en AWS',
            'talks.talk2': 'Introducción a Well-Architected Framework y mejores prácticas',
            'talks.talk3': 'Formando la próxima generación de profesionales cloud',
            'talks.talk4': 'Optimización de costos en AWS: estrategias prácticas',
            'talks.cta': '¿Interesado en que participe como speaker en tu evento?',
            'talks.ctaBtn': 'Contáctame',
            'contact.title': '¿Listo para transformar tu infraestructura?',
            'contact.subtitle': 'Conectemos y exploremos cómo puedo ayudarte a optimizar tu arquitectura en la nube y acelerar tu transformación digital.',
            'contact.location': 'Ubicación',
            'contact.community': 'Únete a nuestra comunidad de +500 profesionales AWS',
            'contact.joinGroup': 'Unirse al Grupo',
            'contact.form.name': 'Nombre',
            'contact.form.email': 'Email',
            'contact.form.subject': 'Asunto',
            'contact.form.message': 'Mensaje',
            'contact.form.send': 'Enviar Mensaje',
            'contact.form.sending': 'Enviando...',
            'contact.form.success': '¡Mensaje enviado! Te responderé pronto.',
            'contact.form.error': 'Error al enviar. Por favor intenta de nuevo.',
            'videos.title': 'Videos',
            'videos.subtitle': 'Tutoriales, conferencias y contenido sobre AWS y Cloud Computing',
            'videos.video1.desc': 'Presentación en AWS Community Day México sobre arquitecturas cloud y mejores prácticas.',
            'videos.video2.desc': 'Sesión del AWS User Group Monterrey sobre servicios y soluciones AWS.',
            'videos.watch': 'Ver Video',
            'videos.more': '¿Quieres ver más contenido?',
            'videos.subscribe': 'Suscríbete al Canal',
            'footer.rights': '© 2025 Hector Martinez. Todos los derechos reservados.'
        },
        en: {
            'hero.greeting': 'Hi, I\'m',
            'nav.home': 'Home',
            'nav.about': 'About',
            'nav.experience': 'Experience',
            'nav.talks': 'Talks',
            'nav.services': 'Services',
            'nav.videos': 'Videos',
            'nav.contact': 'Contact',
            'hero.description': 'I transform ideas into scalable and secure cloud infrastructures. With over 10 years of experience, I help companies adopt AWS and optimize their digital operations.',
            'hero.years': 'Years',
            'hero.certifications': 'Certifications',
            'hero.projects': 'Projects',
            'hero.cta.services': 'View Services',
            'hero.cta.connect': 'Connect',
            'about.title': 'About Me',
            'about.subtitle': 'Passionate about technology and digital transformation',
            'about.text1': 'As Product Development Manager at Escala24x7, I lead the development of Cloud EMx, optimizing processes and reducing costs for our clients. I am also an AWS Re/Start instructor and Co-Leader of AWS User Group Monterrey.',
            'about.text2': 'My passion is helping companies and professionals leverage the power of the cloud to create innovative and scalable solutions.',
            'about.cert1': 'Solid AWS fundamentals',
            'about.cert2': 'Scalable architecture design',
            'about.cert3': 'Training new talent',
            'exp.title': 'Experience',
            'exp.subtitle': 'Featured projects and achievements',
            'exp.emx': 'Innovative product for managed cloud services',
            'exp.usergroup': 'Co-Leader of the most active tech community in the north',
            'exp.speaker': 'International Speaker',
            'exp.speakerDesc': 'Presentations at national and international events',
            'exp.builder': 'Active member sharing knowledge',
            'exp.builderRole': 'AWS Community Builder & Solutions Architect',
            'exp.viewProfile': 'View Builder Profile',
            'talks.title': 'Conferences & Talks',
            'talks.subtitle': 'Sharing knowledge at events and communities',
            'talks.conference': 'Conference',
            'talks.meetup': 'Meetup',
            'talks.talk1': 'Scalable serverless architectures for startups on AWS',
            'talks.talk2': 'Introduction to Well-Architected Framework and best practices',
            'talks.talk3': 'Training the next generation of cloud professionals',
            'talks.talk4': 'AWS cost optimization: practical strategies',
            'talks.cta': 'Interested in having me speak at your event?',
            'talks.ctaBtn': 'Contact Me',
            'contact.title': 'Ready to transform your infrastructure?',
            'contact.subtitle': 'Let us connect and explore how I can help you optimize your cloud architecture and accelerate your digital transformation.',
            'contact.location': 'Location',
            'contact.community': 'Join our community of 500+ AWS professionals',
            'contact.joinGroup': 'Join the Group',
            'contact.form.name': 'Name',
            'contact.form.email': 'Email',
            'contact.form.subject': 'Subject',
            'contact.form.message': 'Message',
            'contact.form.send': 'Send Message',
            'contact.form.sending': 'Sending...',
            'contact.form.success': 'Message sent! I\'ll get back to you soon.',
            'contact.form.error': 'Failed to send. Please try again.',
            'videos.title': 'Videos',
            'videos.subtitle': 'Tutorials, conferences and content about AWS and Cloud Computing',
            'videos.video1.desc': 'Presentation at AWS Community Day Mexico about cloud architectures and best practices.',
            'videos.video2.desc': 'AWS User Group Monterrey session about AWS services and solutions.',
            'videos.watch': 'Watch Video',
            'videos.more': 'Want to see more content?',
            'videos.subscribe': 'Subscribe to Channel',
            'footer.rights': '© 2025 Hector Martinez. All rights reserved.'
        }
    };

    // ===== LANGUAGE TOGGLE =====
    function initLanguage() {
        const savedLang = localStorage.getItem('language') || 'es';
        setLanguage(savedLang);
    }

    function setLanguage(lang) {
        document.documentElement.setAttribute('lang', lang);
        localStorage.setItem('language', lang);

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[lang] && translations[lang][key]) {
                el.textContent = translations[lang][key];
            }
        });
    }

    function toggleLanguage() {
        const currentLang = document.documentElement.getAttribute('lang') || 'es';
        const newLang = currentLang === 'es' ? 'en' : 'es';
        setLanguage(newLang);
    }

    initLanguage();

    if (langToggle) {
        langToggle.addEventListener('click', toggleLanguage);
    }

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

        const cards = document.querySelectorAll('.aws-badge, .exp-card, .talk-card');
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

    // ===== CONTACT FORM HANDLER =====
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');
    const API_ENDPOINT = 'https://t648u0dutd.execute-api.us-east-1.amazonaws.com/dev/contact';

    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const submitBtn = contactForm.querySelector('.btn-submit');
            const btnText = submitBtn.querySelector('.btn-text');
            const btnLoading = submitBtn.querySelector('.btn-loading');
            const currentLang = document.documentElement.getAttribute('lang') || 'es';

            // Show loading state
            btnText.style.display = 'none';
            btnLoading.style.display = 'flex';
            submitBtn.disabled = true;
            formMessage.className = 'form-message';
            formMessage.style.display = 'none';

            const formData = {
                name: document.getElementById('contactName').value,
                email: document.getElementById('contactEmail').value,
                subject: document.getElementById('contactSubject').value,
                message: document.getElementById('contactMessage').value
            };

            try {
                const response = await fetch(API_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    formMessage.className = 'form-message success';
                    formMessage.textContent = translations[currentLang]['contact.form.success'];
                    contactForm.reset();
                } else {
                    throw new Error(result.error || 'Unknown error');
                }
            } catch (error) {
                console.error('Contact form error:', error);
                formMessage.className = 'form-message error';
                formMessage.textContent = translations[currentLang]['contact.form.error'];
            } finally {
                // Reset button state
                btnText.style.display = 'inline';
                btnLoading.style.display = 'none';
                submitBtn.disabled = false;
            }
        });
    }

    console.log('Sitio cargado correctamente');
});
