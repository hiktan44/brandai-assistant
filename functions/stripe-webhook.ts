import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@14.14.0';

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: '2023-10-16',
});

Deno.serve(async (req) => {
  try {
    const signature = req.headers.get("stripe-signature");
    const body = await req.text();
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    
    // Base44 client with service role for admin updates
    const base44 = createClientFromRequest(req);

    if (!signature || !webhookSecret) {
      return Response.json({ error: "Missing signature or secret" }, { status: 400 });
    }

    let event;
    try {
      // Async construction for Deno
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (err) {
      console.error(`Webhook signature verification failed: ${err.message}`);
      return Response.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.metadata.userId;
        const plan = session.metadata.plan;

        if (userId && plan) {
          console.log(`Updating user ${userId} to plan ${plan}`);
          
          // Use service role to update the user
          await base44.asServiceRole.auth.updateUser(userId, {
             plan: plan,
             stripe_customer_id: session.customer,
             stripe_subscription_id: session.subscription,
             subscription_status: 'active'
          });
        }
        break;
      }
      
      case 'customer.subscription.updated': {
         const subscription = event.data.object;
         // Find user by stripe_customer_id or subscription_id
         // Since we can't easily search by these fields in standard User entity (unless we indexed them or filter works)
         // We might need to rely on metadata if it persists on subscription, but subscription metadata might not have userId unless we added it.
         // Checkout session metadata does not automatically transfer to subscription metadata unless configured.
         
         // For now, we'll assume the primary flow is checkout.session.completed.
         // Implementing full sync requires more robust user lookup.
         // However, base44.asServiceRole.auth.updateUser needs ID.
         
         // If we need to handle updates/cancellations, we'd need to lookup user by stripe_customer_id.
         // base44.asServiceRole.users.list() might not support filtering by custom fields easily depending on backend.
         // Let's stick to checkout.session.completed for enabling plan.
         break;
      }
      
      case 'customer.subscription.deleted': {
         const subscription = event.data.object;
         // Handle cancellation
         break;
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error(`Webhook Error: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});