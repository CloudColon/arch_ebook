"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { StaticImageData } from "next/image";
import { book } from "@/content/book";
import { Price } from "./offer";
import { useCart } from "./cart";
import p2 from "@/assets/book-pages/p2.webp";
import p3 from "@/assets/book-pages/p3.webp";
import p5 from "@/assets/book-pages/p5.webp";
import p6 from "@/assets/book-pages/p6.webp";
import p7 from "@/assets/book-pages/p7.webp";
import p8 from "@/assets/book-pages/p8.webp";
import p16 from "@/assets/book-pages/p16.webp";
import p17 from "@/assets/book-pages/p17.webp";
import p18 from "@/assets/book-pages/p18.webp";

// The pages inside the hero book: real pages of the PDF buyers get, as images (file pN = PDF page N, rendered
// 900px wide with `pdftoppm -scale-to-x 900` and saved as WebP). Only a sample is here: the title page, how to
// use the handbook, the first three prompts of chapter 01 and the first two of chapter 02. The last right-hand
// page is the way to buy. Every size in the buy page is in cqw, so it scales with the book.

const RUST = "#b9572a";
const INK = "#26211d";
const PAPER = "#fbf8f2";
const RULE = "#e4dccd";

// Shading along the gutter: on the left edge of a right-hand page, the right edge of a left-hand page.
const gutter = {
  right: "shadow-[inset_12px_0_18px_-12px_rgb(38_33_29/0.35)]",
  left: "shadow-[inset_-12px_0_18px_-12px_rgb(38_33_29/0.35)]",
};

function Page({ side, children }: { side: "left" | "right"; children: ReactNode }) {
  return (
    <div className={`@container absolute inset-0 font-sans ${gutter[side]}`} style={{ backgroundColor: PAPER, color: INK }}>
      <div className="flex h-full flex-col px-[7cqw] pb-[6cqw] pt-[5cqw]">{children}</div>
    </div>
  );
}

function RunningHead({ right }: { right: string }) {
  return (
    <div
      className="flex items-center justify-between gap-[3cqw] border-b-[0.25cqw] pb-[2cqw] text-[2.3cqw] font-bold uppercase tracking-[0.04em]"
      style={{ borderColor: RULE }}
    >
      <p className="shrink-0">
        {book.title} <span className="mx-[1cqw] font-normal text-[#9a8f80]">|</span>
        <span className="font-medium">Edition 2026–27</span>
      </p>
      <p className="truncate font-medium text-[#7a7065]">{right}</p>
    </div>
  );
}

// A page of the book. The US Letter page is wider than the hardcover's page, so it is fitted whole on white
// paper rather than cropped. `show` holds the image back until the book is first opened.
export function PdfPage({ img, side, show = true }: { img: StaticImageData; side: "left" | "right"; show?: boolean }) {
  return (
    <div className="absolute inset-0 bg-white">
      {show && (
        // eslint-disable-next-line @next/next/no-img-element -- plain img keeps the static demo build identical
        <img src={img.src} width={img.width} height={img.height} alt="" decoding="async" className="h-full w-full object-contain" />
      )}
      <div className={`pointer-events-none absolute inset-0 ${gutter[side]}`} aria-hidden />
    </div>
  );
}

// Last right-hand page, under every leaf: the way to buy.
export function BuyPage({ onRead }: { onRead: () => void }) {
  const { add } = useCart();
  return (
    <Page side="right">
      <RunningHead right="Keep reading" />
      <div className="my-auto">
        <p className="text-[2.6cqw] font-bold uppercase tracking-[0.12em]" style={{ color: RUST }}>
          The full book
        </p>
        <p className="mt-[2cqw] text-[7cqw] font-bold leading-[1.08]">
          {book.chaptersCount} chapters.
          <br />
          100 ready-to-use prompts.
        </p>
        <div className="mt-[3.5cqw] h-[0.7cqw] w-[7cqw]" style={{ backgroundColor: RUST }} />
        <p className="mt-[4cqw] font-serif text-[3.2cqw] leading-[1.5] text-[#3a342e]">
          Every prompt comes with its purpose, when to use it, the inputs to gather, a copy-ready prompt and a sample of
          the output.
        </p>
        <div className="mt-[7cqw] grid gap-[2.5cqw]">
          <button
            type="button"
            onClick={() => add()}
            className="flex h-[10cqw] items-center justify-center text-[3.4cqw] font-semibold text-white hover:brightness-110"
            style={{ backgroundColor: RUST }}
          >
            Buy the ebook <Price />
          </button>
          <Link
            href="/#sample"
            onClick={onRead}
            className="flex h-[10cqw] items-center justify-center border-[0.3cqw] text-[3.4cqw] font-semibold hover:bg-[#f1e7da]"
            style={{ borderColor: RUST, color: RUST }}
          >
            See what&apos;s inside
          </Link>
        </div>
      </div>
    </Page>
  );
}

// The inside of the front cover carries the title page, so opening the book lands on the first spread.
export const COVER_INSIDE = p2;

// Turnable leaves, printed on both sides: the front is a right-hand page, the back the next left-hand page.
export const LEAVES: { key: string; label: string; front: StaticImageData; back: StaticImageData }[] = [
  { key: "l1", label: "Prompts 001–010", front: p3, back: p5 },
  { key: "l2", label: "Prompt 002", front: p6, back: p7 },
  { key: "l3", label: "Prompts 011–020", front: p8, back: p16 },
  { key: "l4", label: "Prompt 012", front: p17, back: p18 },
];
