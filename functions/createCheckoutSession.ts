import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@14.14.0';

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: '2023-10-16',
});

const PRICE_IDS = {
  lite: "price_1SnMfwK1CcVKUpco9kZgFHje",
  pro: "price_1SnMfxK1CcVKUpco6dWG32ww",
  // enterprise: "contact_sales" 
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let plan, origin;
    try {
      const body = await req.json();
      plan = body.plan;
      origin = body.origin;
    } catch (e) {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    const appOrigin = origin || req.headers.get("origin");

    if (!appOrigin) {
      return Response.json({ error: 'Origin is required' }, { status: 400 });
    }

    if (!PRICE_IDS[plan]) {
       return Response.json({ error: 'Invalid plan' }, { status: 400 });
    }

    let customerId = user.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.full_name,
        metadata: {
          userId: user.id
        }
      });
      customerId = customer.id;
      
      // Update user with stripe customer id
      await base44.auth.updateMe({ stripe_customer_id: customerId });
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      line_items: [
        {
          price: PRICE_IDS[plan],
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${appOrigin}/MyAccount?success=true`,
      cancel_url: `${appOrigin}/Home?canceled=true`,
      metadata: {
        userId: user.id,
        plan: plan,
        base44_app_id: Deno.env.get("BASE44_APP_ID")
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error("Checkout Session Error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});