const { MercadoPagoConfig, Payment, Preference } = require('mercadopago');
const crypto = require('crypto');

// Validate webhook signature (HMAC-SHA256)
function validateWebhookSignature(xSignature, xRequestId, dataId, secretKey) {
  if (!xSignature || !secretKey) return false;

  // Parse x-signature header
  const parts = xSignature.split(',');
  let ts, hash;

  for (const part of parts) {
    const [key, value] = part.split('=');
    if (key.trim() === 'ts') ts = value.trim();
    if (key.trim() === 'v1') hash = value.trim();
  }

  if (!ts || !hash) return false;

  // Build manifest string
  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;

  // Generate HMAC
  const hmac = crypto.createHmac('sha256', secretKey);
  hmac.update(manifest);
  const calculatedHash = hmac.digest('hex');

  return calculatedHash === hash;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function createResponse(statusCode, body, origin) {
  const allowedOrigins = [
    'https://hmartinez.info',
    'http://localhost:8080',
    'http://localhost:8888',
    'http://127.0.0.1:8080',
    'http://127.0.0.1:8888'
  ];

  const corsOrigin = allowedOrigins.includes(origin) ? origin : allowedOrigins[0];

  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': corsOrigin,
      'Access-Control-Allow-Headers': 'Content-Type',
    },
    body: JSON.stringify(body),
  };
}

module.exports.processPayment = async (event) => {
  const origin = event.headers?.origin || event.headers?.Origin || '';

  try {
    const body = JSON.parse(event.body || '{}');

    // Validation
    if (!body.token) {
      return createResponse(400, { error: 'token is required' }, origin);
    }

    if (!body.transaction_amount || body.transaction_amount <= 0) {
      return createResponse(400, { error: 'valid transaction_amount is required' }, origin);
    }

    if (!body.payment_method_id) {
      return createResponse(400, { error: 'payment_method_id is required' }, origin);
    }

    if (!body.payer?.email || !isValidEmail(body.payer.email)) {
      return createResponse(400, { error: 'valid payer email is required' }, origin);
    }

    // Initialize MercadoPago
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      console.error('MERCADOPAGO_ACCESS_TOKEN not configured');
      return createResponse(500, { error: 'Payment service not configured' }, origin);
    }

    const client = new MercadoPagoConfig({ accessToken });
    const payment = new Payment(client);

    // Generate external reference for conciliation
    const externalReference = `HMTZ-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    // Create payment with 3DS support and webhook notification
    const paymentData = {
      transaction_amount: Number(body.transaction_amount),
      token: body.token,
      description: body.description || 'Servicio de consultoría',
      installments: Number(body.installments) || 1,
      payment_method_id: body.payment_method_id,
      issuer_id: body.issuer_id,
      statement_descriptor: 'HMTZ CONSULT',
      external_reference: externalReference,
      three_d_secure_mode: body.three_d_secure_mode || 'optional',
      notification_url: 'https://t648u0dutd.execute-api.us-east-1.amazonaws.com/dev/webhook/mercadopago',
      payer: {
        email: body.payer.email,
        identification: body.payer.identification,
        first_name: body.payer.first_name,
        last_name: body.payer.last_name,
      },
    };

    const result = await payment.create({ body: paymentData });

    return createResponse(200, {
      status: result.status,
      status_detail: result.status_detail,
      id: result.id,
      external_reference: externalReference,
    }, origin);

  } catch (error) {
    console.error('MercadoPago error:', error);
    return createResponse(503, {
      error: 'Payment processing failed',
      detail: error.message
    }, origin);
  }
};

// Process payment based on status
async function processPaymentStatus(paymentInfo) {
  const { id, status, status_detail, external_reference, transaction_amount, payer } = paymentInfo;

  const paymentData = {
    id,
    status,
    status_detail,
    external_reference,
    transaction_amount,
    payer_email: payer?.email,
    date_approved: paymentInfo.date_approved,
    date_created: paymentInfo.date_created,
    payment_method_id: paymentInfo.payment_method_id,
    payment_type_id: paymentInfo.payment_type_id,
  };

  switch (status) {
    case 'approved':
      console.log('PAYMENT APPROVED:', JSON.stringify(paymentData, null, 2));
      // Here you would:
      // - Update order status in database
      // - Send confirmation email to customer
      // - Notify via SNS/SQS for fulfillment
      // - Log for accounting/reconciliation
      break;

    case 'pending':
    case 'in_process':
      console.log('PAYMENT PENDING:', JSON.stringify(paymentData, null, 2));
      // Payment is pending - might be waiting for:
      // - Bank transfer completion
      // - Cash payment at OXXO/7-Eleven
      // - Card review by MercadoPago
      break;

    case 'authorized':
      console.log('PAYMENT AUTHORIZED:', JSON.stringify(paymentData, null, 2));
      // Card was authorized but not captured yet
      // You need to capture it within the timeframe
      break;

    case 'rejected':
      console.log('PAYMENT REJECTED:', JSON.stringify({
        ...paymentData,
        rejection_reason: status_detail,
      }, null, 2));
      // Common rejection reasons:
      // cc_rejected_insufficient_amount, cc_rejected_bad_filled_security_code, etc.
      break;

    case 'cancelled':
      console.log('PAYMENT CANCELLED:', JSON.stringify(paymentData, null, 2));
      // Payment was cancelled (by user or timeout)
      break;

    case 'refunded':
    case 'charged_back':
      console.log('PAYMENT REFUNDED/CHARGEBACK:', JSON.stringify(paymentData, null, 2));
      // Handle refund/chargeback - update order, inventory, etc.
      break;

    default:
      console.log('PAYMENT STATUS UNKNOWN:', JSON.stringify(paymentData, null, 2));
  }

  return paymentData;
}

// Webhook handler for payment notifications
module.exports.webhook = async (event) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] Webhook received`);

  try {
    // Extract headers for signature validation
    const headers = event.headers || {};
    const xSignature = headers['x-signature'] || headers['X-Signature'];
    const xRequestId = headers['x-request-id'] || headers['X-Request-Id'];

    // Parse body (can be JSON or query params)
    let data;
    if (event.body) {
      data = JSON.parse(event.body);
    } else {
      data = event.queryStringParameters || {};
    }

    console.log('Notification type:', data.type);
    console.log('Notification action:', data.action);

    // Validate webhook signature if secret is configured
    const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
    if (webhookSecret && xSignature) {
      const isValid = validateWebhookSignature(xSignature, xRequestId, data.data?.id, webhookSecret);
      if (!isValid) {
        console.warn('Invalid webhook signature - possible spoofing attempt');
        // Still return 200 to not reveal validation failure to attacker
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ received: true }),
        };
      }
      console.log('Webhook signature validated successfully');
    }

    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      console.error('MERCADOPAGO_ACCESS_TOKEN not configured');
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ received: true, error: 'Service not configured' }),
      };
    }

    const client = new MercadoPagoConfig({ accessToken });
    const payment = new Payment(client);

    // Handle different notification types
    if (data.type === 'payment') {
      const paymentId = data.data?.id;
      if (!paymentId) {
        console.warn('Payment notification missing ID');
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ received: true }),
        };
      }

      console.log(`Fetching payment details for ID: ${paymentId}`);

      try {
        // IMPORTANT: Always fetch current payment status from API
        // Never trust the webhook data alone - always verify with GET
        const paymentInfo = await payment.get({ id: paymentId });

        // Process based on payment status
        const processedData = await processPaymentStatus(paymentInfo);

        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            received: true,
            payment_id: paymentId,
            status: processedData.status,
          }),
        };
      } catch (err) {
        console.error(`Error fetching payment ${paymentId}:`, err.message);
        // Return 200 to acknowledge, but log error for investigation
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ received: true, error: 'fetch_failed' }),
        };
      }
    }

    // Handle merchant_order notifications (for Checkout Pro)
    if (data.type === 'merchant_order') {
      console.log('Merchant order notification:', data.data?.id);
      // You can fetch merchant order details if needed
      // const { MerchantOrder } = require('mercadopago');
      // const merchantOrder = new MerchantOrder(client);
      // const orderInfo = await merchantOrder.get({ merchantOrderId: data.data.id });
    }

    // Handle test notifications
    if (data.type === 'test') {
      console.log('Test notification received - webhook is working!');
    }

    // Always return 200 to acknowledge receipt
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ received: true }),
    };

  } catch (error) {
    console.error('Webhook processing error:', error);
    // Return 200 anyway to prevent MP from retrying unnecessarily
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ received: true, error: error.message }),
    };
  }
};

// Create preference for Checkout Pro (wallet payments)
module.exports.createPreference = async (event) => {
  const origin = event.headers?.origin || event.headers?.Origin || '';

  try {
    const body = JSON.parse(event.body || '{}');

    if (!body.title || !body.price) {
      return createResponse(400, { error: 'title and price are required' }, origin);
    }

    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      return createResponse(500, { error: 'Payment service not configured' }, origin);
    }

    const client = new MercadoPagoConfig({ accessToken });
    const preference = new Preference(client);

    const externalReference = `HMTZ-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    const preferenceData = {
      items: [{
        title: body.title,
        unit_price: Number(body.price),
        quantity: 1,
        currency_id: 'MXN',
      }],
      external_reference: externalReference,
      statement_descriptor: 'HMTZ CONSULT',
      back_urls: {
        success: 'https://hmartinez.info/servicios/?status=success',
        failure: 'https://hmartinez.info/servicios/?status=failure',
        pending: 'https://hmartinez.info/servicios/?status=pending',
      },
      auto_return: 'approved',
      notification_url: 'https://t648u0dutd.execute-api.us-east-1.amazonaws.com/dev/webhook/mercadopago',
      payment_methods: {
        excluded_payment_types: [],
        excluded_payment_methods: [],
        installments: 12,
      },
    };

    const result = await preference.create({ body: preferenceData });

    return createResponse(200, {
      id: result.id,
      init_point: result.init_point,
      sandbox_init_point: result.sandbox_init_point,
      external_reference: externalReference,
    }, origin);

  } catch (error) {
    console.error('Preference error:', error);
    return createResponse(503, {
      error: 'Could not create preference',
      detail: error.message
    }, origin);
  }
};
