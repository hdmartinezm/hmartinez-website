/**
 * Script para reorganizar el layout en móviles
 * Navegación arriba, contenido principal en el medio, contacto/actividades abajo
 */

(function() {
    let mobileFooterContainer = null;
    let originalSidebarFooter = null;
    
    function isMobile() {
        return window.innerWidth <= 768;
    }
    
    function createMobileLayout() {
        if (isMobile() && !mobileFooterContainer) {
            // Crear contenedor para el footer móvil
            mobileFooterContainer = document.createElement('div');
            mobileFooterContainer.className = 'mobile-sidebar-footer';
            mobileFooterContainer.style.cssText = `
                background: var(--bg-secondary);
                border-top: 1px solid #333333;
                padding: 1.5rem;
                order: 3;
            `;
            
            // Obtener elementos del sidebar footer
            const sidebarFooter = document.querySelector('.sidebar-footer');
            if (sidebarFooter) {
                originalSidebarFooter = sidebarFooter.cloneNode(true);
                
                // Mover el contenido al nuevo contenedor
                mobileFooterContainer.innerHTML = sidebarFooter.innerHTML;
                
                // Ocultar el sidebar footer original en móviles
                sidebarFooter.style.display = 'none';
                
                // Agregar el nuevo contenedor al final del wrapper
                const wrapper = document.getElementById('wrapper');
                if (wrapper) {
                    wrapper.appendChild(mobileFooterContainer);
                }
            }
        }
    }
    
    function restoreDesktopLayout() {
        if (!isMobile() && mobileFooterContainer) {
            // Restaurar layout de desktop
            const sidebarFooter = document.querySelector('.sidebar-footer');
            if (sidebarFooter && originalSidebarFooter) {
                sidebarFooter.style.display = '';
                sidebarFooter.innerHTML = originalSidebarFooter.innerHTML;
            }
            
            // Remover contenedor móvil
            if (mobileFooterContainer.parentNode) {
                mobileFooterContainer.parentNode.removeChild(mobileFooterContainer);
            }
            mobileFooterContainer = null;
        }
    }
    
    function handleResize() {
        if (isMobile()) {
            createMobileLayout();
        } else {
            restoreDesktopLayout();
        }
    }
    
    // Ejecutar al cargar la página
    document.addEventListener('DOMContentLoaded', handleResize);
    
    // Ejecutar al redimensionar
    window.addEventListener('resize', handleResize);
    
    // Ejecutar al cambiar orientación
    window.addEventListener('orientationchange', function() {
        setTimeout(handleResize, 100);
    });
})();