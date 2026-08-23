/**
 * Payment Integration - Mercado Pago Checkout Pro
 * hmartinez.info/servicios/
 */

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    // API endpoint (Lambda + API Gateway)
    apiUrl: 'https://l1eovjqm04.execute-api.us-east-1.amazonaws.com/dev',
    // Use sandbox for testing, production for live
    useSandbox: false
  };

  // DOM Elements
  const elements = {
    payButtons: document.querySelectorAll('.btn-pay'),
    loadingOverlay: document.getElementById('loadingOverlay'),
    statusMessage: document.getElementById('statusMessage')
  };

  /**
   * Initialize payment system
   */
  function init() {
    // Check for payment status in URL (redirect from MercadoPago)
    handlePaymentStatus();

    // Attach click handlers to payment buttons
    elements.payButtons.forEach(button => {
      button.addEventListener('click', handlePaymentClick);
    });
  }

  /**
   * Handle payment button click
   */
  async function handlePaymentClick(event) {
    event.preventDefault();

    const button = event.currentTarget;
    const service = button.dataset.service;
    const title = button.dataset.title;
    const price = parseFloat(button.dataset.price);

    if (!title || !price) {
      showError('Error en la configuración del servicio');
      return;
    }

    // Disable button and show loading
    button.disabled = true;
    button.textContent = 'Procesando...';
    showLoading(true);

    try {
      // Create preference via Lambda API
      const response = await createPreference(title, price);

      if (response.init_point) {
        // Redirect to MercadoPago checkout
        const checkoutUrl = CONFIG.useSandbox ? response.sandbox_init_point : response.init_point;
        window.location.href = checkoutUrl;
      } else {
        throw new Error('No se recibió URL de checkout');
      }

    } catch (error) {
      console.error('Payment error:', error);
      showError('Error al procesar el pago. Por favor intenta de nuevo.');

      // Re-enable button
      button.disabled = false;
      button.textContent = getOriginalButtonText(service);
      showLoading(false);
    }
  }

  /**
   * Create payment preference via API
   */
  async function createPreference(title, price) {
    const response = await fetch(`${CONFIG.apiUrl}/preference`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: title,
        price: price
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  /**
   * Handle payment status from URL params (after redirect)
   */
  function handlePaymentStatus() {
    const urlParams = new URLSearchParams(window.location.search);
    const status = urlParams.get('status');
    const paymentId = urlParams.get('payment_id');
    const externalReference = urlParams.get('external_reference');

    if (!status) return;

    let statusClass, title, message;

    switch (status) {
      case 'success':
      case 'approved':
        statusClass = 'success';
        title = '¡Pago exitoso!';
        message = 'Tu pago ha sido procesado correctamente. Recibirás un email con los detalles para agendar tu sesión.';
        break;

      case 'pending':
      case 'in_process':
        statusClass = 'pending';
        title = 'Pago pendiente';
        message = 'Tu pago está siendo procesado. Te notificaremos cuando se complete. Si pagaste en efectivo, tienes hasta 3 días para completarlo.';
        break;

      case 'failure':
      case 'rejected':
        statusClass = 'error';
        title = 'Pago no completado';
        message = 'El pago no pudo ser procesado. Por favor verifica los datos o intenta con otro método de pago.';
        break;

      default:
        return;
    }

    showStatusMessage(statusClass, title, message);

    // Clean URL without reloading
    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, document.title, cleanUrl);

    // Log for debugging (remove in production)
    if (paymentId) {
      console.log('Payment ID:', paymentId);
      console.log('External Reference:', externalReference);
    }
  }

  /**
   * Show status message using safe DOM methods
   */
  function showStatusMessage(statusClass, title, message) {
    const statusContent = elements.statusMessage.querySelector('.status-content');

    // Clear existing content
    statusContent.textContent = '';
    statusContent.className = 'status-content ' + statusClass;

    // Create elements safely
    const titleElement = document.createElement('h3');
    titleElement.textContent = title;

    const messageElement = document.createElement('p');
    messageElement.textContent = message;

    // Append to container
    statusContent.appendChild(titleElement);
    statusContent.appendChild(messageElement);

    elements.statusMessage.style.display = 'block';

    // Scroll to message
    elements.statusMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /**
   * Show/hide loading overlay
   */
  function showLoading(show) {
    elements.loadingOverlay.style.display = show ? 'flex' : 'none';
  }

  /**
   * Show error message
   */
  function showError(message) {
    showStatusMessage('error', 'Error', message);
  }

  /**
   * Get original button text based on service
   */
  function getOriginalButtonText(service) {
    const texts = {
      'consultoria-express': 'Reservar Sesión',
      'consultoria-profunda': 'Reservar Sesión',
      'well-architected': 'Solicitar Revisión'
    };
    return texts[service] || 'Pagar';
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
