import { Request, Response, Router } from "express";
import Stripe from "stripe";
import { getDb } from "../db";
import { users, subscriptionHistory } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { notifyOwner } from "../_core/notification";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

export const stripeWebhookRouter = Router();

// Raw body parser for webhook signature verification
stripeWebhookRouter.post(
  "/webhook",
  async (req: Request, res: Response) => {
    const sig = req.headers["stripe-signature"] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("[Stripe Webhook] No webhook secret configured");
      return res.status(500).json({ error: "Webhook secret not configured" });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error("[Stripe Webhook] Signature verification failed:", err.message);
      return res.status(400).json({ error: `Webhook Error: ${err.message}` });
    }

    // Handle test events
    if (event.id.startsWith("evt_test_")) {
      console.log("[Stripe Webhook] Test event detected, returning verification response");
      return res.json({ verified: true });
    }

    console.log(`[Stripe Webhook] Received event: ${event.type} (${event.id})`);

    try {
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          await handleCheckoutCompleted(session);
          break;
        }

        case "customer.subscription.created":
        case "customer.subscription.updated": {
          const subscription = event.data.object as Stripe.Subscription;
          await handleSubscriptionUpdate(subscription);
          break;
        }

        case "customer.subscription.deleted": {
          const subscription = event.data.object as Stripe.Subscription;
          await handleSubscriptionCanceled(subscription);
          break;
        }

        case "invoice.paid": {
          const invoice = event.data.object as Stripe.Invoice;
          console.log(`[Stripe Webhook] Invoice paid: ${invoice.id}`);
          break;
        }

        case "invoice.payment_failed": {
          const invoice = event.data.object as Stripe.Invoice;
          console.log(`[Stripe Webhook] Invoice payment failed: ${invoice.id}`);
          // Could send notification to user here
          break;
        }

        default:
          console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
      }

      res.json({ received: true });
    } catch (error) {
      console.error("[Stripe Webhook] Error processing event:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  }
);

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const db = await getDb();
  if (!db) {
    console.error("[Stripe] Database not available");
    return;
  }

  const userId = session.metadata?.user_id;
  const customerEmail = session.customer_email || session.metadata?.customer_email;

  console.log(`[Stripe] Checkout completed for user ${userId}, email: ${customerEmail}`);

  if (!userId) {
    console.error("[Stripe] No user_id in session metadata");
    return;
  }

  const userIdNum = parseInt(userId);

  // Get subscription details
  const subscriptionId = session.subscription as string;
  
  if (subscriptionId) {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId) as any;
    const currentPeriodEnd = new Date((subscription.current_period_end || Date.now() / 1000) * 1000);

    // Update user to PRO
    await db.update(users).set({
      subscriptionTier: "pro",
      stripeCustomerId: session.customer as string,
      subscriptionExpiresAt: currentPeriodEnd,
    }).where(eq(users.id, userIdNum));

    // Record in subscription history
    await db.insert(subscriptionHistory).values({
      userId: userIdNum,
      previousTier: "free",
      newTier: "pro",
      stripePaymentId: subscriptionId,
      amount: session.amount_total || 500, // in cents
      reason: "upgrade",
    });

    console.log(`[Stripe] User ${userId} upgraded to PRO until ${currentPeriodEnd}`);
    
    // Send notification to user
    await notifyOwner({
      title: "🎉 PRO Subscription Activated",
      content: `User ${customerEmail} has successfully upgraded to PRO! Subscription expires on ${currentPeriodEnd.toLocaleDateString()}.`
    });
  }
}

async function handleSubscriptionUpdate(subscription: any) {
  const db = await getDb();
  if (!db) return;

  const customerId = subscription.customer as string;
  const currentPeriodEnd = new Date((subscription.current_period_end || Date.now() / 1000) * 1000);
  const status = subscription.status;

  console.log(`[Stripe] Subscription ${subscription.id} updated: status=${status}`);

  // Find user by stripe customer ID
  const [user] = await db.select().from(users).where(eq(users.stripeCustomerId, customerId)).limit(1);

  if (!user) {
    console.error(`[Stripe] No user found for customer ${customerId}`);
    return;
  }

  if (status === "active" || status === "trialing") {
    await db.update(users).set({
      subscriptionTier: "pro",
      subscriptionExpiresAt: currentPeriodEnd,
    }).where(eq(users.id, user.id));
  } else if (status === "past_due" || status === "unpaid") {
    console.log(`[Stripe] User ${user.id} subscription is ${status}`);
  }
}

async function handleSubscriptionCanceled(subscription: Stripe.Subscription) {
  const db = await getDb();
  if (!db) return;

  const customerId = subscription.customer as string;

  console.log(`[Stripe] Subscription ${subscription.id} canceled`);

  // Find user by stripe customer ID
  const [user] = await db.select().from(users).where(eq(users.stripeCustomerId, customerId)).limit(1);

  if (!user) {
    console.error(`[Stripe] No user found for customer ${customerId}`);
    return;
  }

  // Downgrade to free
  await db.update(users).set({
    subscriptionTier: "free",
  }).where(eq(users.id, user.id));

  // Record in history
  await db.insert(subscriptionHistory).values({
    userId: user.id,
    previousTier: "pro",
    newTier: "free",
    stripePaymentId: subscription.id,
    amount: 0,
    reason: "cancelled",
  });

  console.log(`[Stripe] User ${user.id} downgraded to FREE`);
  
  // Send notification to user
  await notifyOwner({
    title: "📉 PRO Subscription Downgraded",
    content: `User ${user.email} has canceled their PRO subscription and been downgraded to FREE tier.`
  });
}
