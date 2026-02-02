// Stripe Product Configuration for Prompt Architect PRO

export const STRIPE_PRODUCTS = {
  PRO_MONTHLY: {
    priceId: process.env.STRIPE_PRICE_ID || "price_1SwB8f35789fiGfS8OD5h01A",
    name: "Prompt Architect PRO",
    description: "Unlimited AI prompt generation with all premium features",
    price: 5.00,
    currency: "EUR",
    interval: "month" as const,
    features: [
      "Unlimited prompts",
      "All 8 camera bodies",
      "All 8 lens options", 
      "All 16 lighting setups",
      "Character DNA System",
      "Batch Generation",
      "Story Mode",
      "Export (PDF, JSON, CSV)",
      "Preset Combos",
      "Analytics Dashboard",
      "Priority support",
    ],
  },
} as const;

export type ProductKey = keyof typeof STRIPE_PRODUCTS;
