"use client";

import { createContext, use, useEffect, useState } from "react";
import { book, formatINR, offerFor, type Offer } from "@/content/book";
import { DEMO } from "@/lib/demo";

// The live launch offer. Pages are prerendered with the ₹599 offer; the browser then asks /api/offer once for
// the real count, so the price and the seats left follow the paid orders without a rebuild.
const OfferContext = createContext<Offer>(offerFor(null));

export function OfferProvider({ children }: { children: React.ReactNode }) {
  const [offer, setOffer] = useState(() => offerFor(null));

  useEffect(() => {
    if (DEMO) return; // the static demo has no server to ask
    let live = true;
    fetch("/api/offer", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Offer>) : null))
      .then((o) => live && o && setOffer(o))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  return <OfferContext value={offer}>{children}</OfferContext>;
}

export function useOffer() {
  return use(OfferContext);
}

// The price a new order is charged now.
export function Price() {
  return <>{formatINR(useOffer().pricePaise)}</>;
}

// ₹1,200 struck through, only while the offer runs.
export function WasPrice({ className = "" }: { className?: string }) {
  return useOffer().active ? <s className={className}>{formatINR(book.mrpPaise)}</s> : null;
}

export function OfferOnly({ children, otherwise = null }: { children: React.ReactNode; otherwise?: React.ReactNode }) {
  return <>{useOffer().active ? children : otherwise}</>;
}

// "37 of 100 left", once the count has loaded and while seats remain.
export function SeatsLeft({ className = "" }: { className?: string }) {
  const { active, left, seats } = useOffer();
  if (!active || left === null) return null;
  return (
    <span className={className}>
      {left} of {seats} left
    </span>
  );
}
