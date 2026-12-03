import Stripe from "stripe";

import { env } from "../config/env.js";

export function getStripe(): Stripe | null {
  if (!env.stripeSecretKey) return null;
  return new Stripe(env.stripeSecretKey);
}

export const APPLICATION_FEE_PAISE = env.applicationFeePaise;
