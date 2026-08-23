const Stripe = require('stripe');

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

// Create Stripe Checkout Session
module.exports.createCheckoutSession = async (event) => {
  const origin = event.headers?.origin || event.headers?.Origin || '';

  try {
    const body = JSON.parse(event.body || '{}');

    if (!body.title || !body.price) {
      return createResponse(400, { error: 'title and price are required' }, origin);
    }

    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeSecretKey) {
      console.error('STRIPE_SECRET_KEY not configured');
      return createResponse(500, { error: 'Payment service not configured' }, origin);
    }

    const stripe = new Stripe(stripeSecretKey);

    // Convert MXN to centavos (Stripe uses smallest currency unit)
    const amountInCentavos = Math.round(Number(body.price) * 100);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'mxn',
            product_data: {
              name: body.title,
              description: body.description || 'Servicio de consultoría AWS',
            },
            unit_amount: amountInCentavos,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: 'https://hmartinez.info/servicios/?status=success&session_id={CHECKOUT_SESSION_ID}',
      cancel_url: 'https://hmartinez.info/servicios/?status=cancelled',
      customer_email: body.email || undefined,
      metadata: {
        service: body.service || 'consultoria',
      },
    });

    return createResponse(200, {
      sessionId: session.id,
      url: session.url,
    }, origin);

  } catch (error) {
    console.error('Stripe error:', error);
    return createResponse(503, {
      error: 'Could not create checkout session',
      detail: error.message
    }, origin);
  }
};

// Stripe Webhook handler
module.exports.stripeWebhook = async (event) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] Stripe webhook received`);

  try {
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!stripeSecretKey) {
      console.error('STRIPE_SECRET_KEY not configured');
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ received: true, error: 'Service not configured' }),
      };
    }

    const stripe = new Stripe(stripeSecretKey);
    const sig = event.headers['stripe-signature'] || event.headers['Stripe-Signature'];

    let stripeEvent;

    if (webhookSecret && sig) {
      try {
        stripeEvent = stripe.webhooks.constructEvent(event.body, sig, webhookSecret);
        console.log('Webhook signature verified');
      } catch (err) {
        console.warn('Webhook signature verification failed:', err.message);
        return {
          statusCode: 400,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Webhook signature verification failed' }),
        };
      }
    } else {
      stripeEvent = JSON.parse(event.body);
      console.log('Webhook signature not verified (no secret configured)');
    }

    console.log('Event type:', stripeEvent.type);

    // Handle the event
    switch (stripeEvent.type) {
      case 'checkout.session.completed':
        const session = stripeEvent.data.object;
        console.log('PAYMENT SUCCESSFUL:', JSON.stringify({
          sessionId: session.id,
          customerEmail: session.customer_email,
          amountTotal: session.amount_total,
          currency: session.currency,
          paymentStatus: session.payment_status,
          metadata: session.metadata,
        }, null, 2));
        // Here you would:
        // - Send confirmation email
        // - Update database
        // - Trigger fulfillment
        break;

      case 'checkout.session.expired':
        console.log('SESSION EXPIRED:', stripeEvent.data.object.id);
        break;

      case 'payment_intent.payment_failed':
        const paymentIntent = stripeEvent.data.object;
        console.log('PAYMENT FAILED:', JSON.stringify({
          id: paymentIntent.id,
          error: paymentIntent.last_payment_error?.message,
        }, null, 2));
        break;

      default:
        console.log('Unhandled event type:', stripeEvent.type);
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ received: true }),
    };

  } catch (error) {
    console.error('Stripe webhook error:', error);
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ received: true, error: error.message }),
    };
  }
};
