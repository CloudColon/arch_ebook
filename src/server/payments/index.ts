import "server-only";
import { cashfreeProvider } from "./cashfree";
import { iciciProvider } from "./icici";
import { mockProvider } from "./mock";
import type { PaymentProvider } from "./types";

export function paymentProvider(): PaymentProvider {
  // Cashfree unless told otherwise. The test gateway is opt-in only, so a deploy without PAYMENT_PROVIDER
  // can never hand out free books: an unconfigured Cashfree throws and checkout says payments are unavailable.
  const name = process.env.PAYMENT_PROVIDER;
  if (name === "mock") return mockProvider;
  if (name === "icici") return iciciProvider;
  return cashfreeProvider;
}

export function isMockPayments() {
  return paymentProvider().name === "mock";
}
