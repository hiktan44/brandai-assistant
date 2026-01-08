import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@14.14.0';

const stripe = new Stripe(Deno.env.get("STRIPE_API_KEY") || "", {
  apiVersion: '2023-10-16',
});

const PRICE_IDS = {
  lite: "price_lite_id_placeholder", // User needs to replace these with actual Stripe Price IDs
  pro: "price_pro_id_placeholder",
  enterprise: "price_enterprise_id_placeholder"
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { plan } = await req.json();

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
      // Note: In a real app we might want to do this via webhook or here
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
      success_url: `${req.headers.get("origin")}/MyAccount?success=true`,
      cancel_url: `${req.headers.get("origin")}/Home?canceled=true`,
      metadata: {
        userId: user.id,
        plan: plan
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});