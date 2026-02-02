import { describe, it, expect } from "vitest";

describe("Stripe Integration", () => {
  it("should have STRIPE_SECRET_KEY configured", () => {
    expect(process.env.STRIPE_SECRET_KEY).toBeDefined();
    expect(process.env.STRIPE_SECRET_KEY).toMatch(/^sk_test_/);
  });

  it("should have STRIPE_PRICE_ID configured", () => {
    expect(process.env.STRIPE_PRICE_ID).toBeDefined();
    expect(process.env.STRIPE_PRICE_ID).toMatch(/^price_/);
  });

  it("should have STRIPE_WEBHOOK_SECRET configured", () => {
    expect(process.env.STRIPE_WEBHOOK_SECRET).toBeDefined();
  });

  it("should export createCheckoutSession function", async () => {
    const { createCheckoutSession } = await import("./stripe/checkout");
    expect(typeof createCheckoutSession).toBe("function");
  });

  it("should export stripeWebhookRouter", async () => {
    const { stripeWebhookRouter } = await import("./stripe/webhook");
    expect(stripeWebhookRouter).toBeDefined();
  });

  it("should have STRIPE_PRODUCTS configured", async () => {
    const { STRIPE_PRODUCTS } = await import("./stripe/products");
    expect(STRIPE_PRODUCTS.PRO_MONTHLY).toBeDefined();
    expect(STRIPE_PRODUCTS.PRO_MONTHLY.priceId).toBe(process.env.STRIPE_PRICE_ID);
    expect(STRIPE_PRODUCTS.PRO_MONTHLY.price).toBe(5.00);
    expect(STRIPE_PRODUCTS.PRO_MONTHLY.currency).toBe("EUR");
    expect(STRIPE_PRODUCTS.PRO_MONTHLY.interval).toBe("month");
  });
});
