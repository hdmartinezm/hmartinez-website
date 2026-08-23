/**
 * Payment Integration - Mercado Pago + Stripe
 * hmartinez.info/servicios/
 */

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    apiUrl: 'https://l1eovjqm04.execute-api.us-east-1.amazonaws.com/dev',
    useSandbox: false
  };

  // State
  let selectedService = null;

  // DOM Elements
  const elements = {
    payButtons: document.querySelectorAll('.btn-pay'),
    loadingOverlay: document.getElementById('loadingOverlay'),
    statusMessage: document.getElementById('statusMessage'),
    paymentModal: document.getElementById('paymentModal'),
    modalClose: document.getElementById('modalClose'),
    modalServiceName: document.getElementById('modalServiceName'),
    modalServicePrice: document.getElementById('modalServicePrice'),
    paymentOptions: document.querySelectorAll('.payment-option')
  };

  /**
   * Initialize payment system
   */
  function init() {
    handlePaymentStatus();

    elements.payButtons.forEach(button => {
      button.addEventListener('click', handlePayButtonClick);
    });

    if (elements.modalClose) {
      elements.modalClose.addEventListener('click', closeModal);
    }

    const modalOverlay = document.querySelector('.modal-overlay');
    if (modalOverlay) {
      modalOverlay.addEventListener('click', closeModal);
    }

    elements.paymentOptions.forEach(option => {
      option.addEventListener('click', handlePaymentMethodSelect);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  /**
   * Handle pay button click - show modal
   */
  function handlePayButtonClick(event) {
    event.preventDefault();

    const button = event.currentTarget;
    selectedService = {
      id: button.dataset.service,
      title: button.dataset.title,
      price: parseFloat(button.dataset.price)
    };

    if (elements.modalServiceName) {
      elements.modalServiceName.textContent = selectedService.title;
    }
    if (elements.modalServicePrice) {
      elements.modalServicePrice.textContent = '$' + selectedService.price.toLocaleString() + ' MXN';
    }

    openModal();
  }

  /**
   * Handle payment method selection
   */
  async function handlePaymentMethodSelect(event) {
    const method = event.currentTarget.dataset.method;

    if (!selectedService) {
      showError('Por favor selecciona un servicio primero');
      return;
    }

    closeModal();
    showLoading(true);

    try {
      if (method === 'mercadopago') {
        await processWithMercadoPago();
      } else if (method === 'stripe') {
        await processWithStripe();
      }
    } catch (error) {
      console.error('Payment error:', error);
      showError('Error al procesar el pago. Por favor intenta de nuevo.');
      showLoading(false);
    }
  }

  /**
   * Process payment with Mercado Pago
   */
  async function processWithMercadoPago() {
    const response = await fetch(CONFIG.apiUrl + '/preference', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: selectedService.title,
        price: selectedService.price
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Error en Mercado Pago');
    }

    const data = await response.json();

    if (data.init_point) {
      const checkoutUrl = CONFIG.useSandbox ? data.sandbox_init_point : data.init_point;
      window.location.href = checkoutUrl;
    } else {
      throw new Error('No se recibió URL de checkout');
    }
  }

  /**
   * Process payment with Stripe
   */
  async function processWithStripe() {
    const response = await fetch(CONFIG.apiUrl + '/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: selectedService.title,
        price: selectedService.price,
        service: selectedService.id
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Error en Stripe');
    }

    const data = await response.json();

    if (data.url) {
      window.location.href = data.url;
    } else {
      throw new Error('No se recibió URL de checkout');
    }
  }

  /**
   * Handle payment status from URL params
   */
  function handlePaymentStatus() {
    const urlParams = new URLSearchParams(window.location.search);
    const status = urlParams.get('status');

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
        message = 'Tu pago está siendo procesado. Te notificaremos cuando se complete.';
        break;

      case 'failure':
      case 'rejected':
      case 'cancelled':
        statusClass = 'error';
        title = 'Pago no completado';
        message = 'El pago no pudo ser procesado. Por favor intenta de nuevo o usa otro método de pago.';
        break;

      default:
        return;
    }

    showStatusMessage(statusClass, title, message);

    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, document.title, cleanUrl);
  }

  /**
   * Open payment modal
   */
  function openModal() {
    if (elements.paymentModal) {
      elements.paymentModal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
  }

  /**
   * Close payment modal
   */
  function closeModal() {
    if (elements.paymentModal) {
      elements.paymentModal.style.display = 'none';
      document.body.style.overflow = '';
    }
  }

  /**
   * Show status message
   */
  function showStatusMessage(statusClass, title, message) {
    const statusContent = elements.statusMessage.querySelector('.status-content');

    statusContent.textContent = '';
    statusContent.className = 'status-content ' + statusClass;

    const titleElement = document.createElement('h3');
    titleElement.textContent = title;

    const messageElement = document.createElement('p');
    messageElement.textContent = message;

    statusContent.appendChild(titleElement);
    statusContent.appendChild(messageElement);

    elements.statusMessage.style.display = 'block';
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

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
