"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { book } from "@/content/book";
import { BookCover } from "./book-cover";
import { BookBody, FrontBoardEdges } from "./book-3d";
import { BuyPage, COVER_INSIDE, LEAVES, PdfPage } from "./inside-pages";

// The hero book, a hardcover seen from a little above with its spine turned toward you. It tilts toward the pointer, and a click swings
// the cover open on its spine to the title page and "How to use this handbook", real pages of the book. From there the
// visitor turns pages like a real book: click the right-hand page to turn it over, the left-hand page to turn it back.

// A turned leaf lies just inside the open cover; each later one sits slightly on top of the one before.
const turnedAngle = (k: number) => -136 + k * 1.2;

export function HeroBook() {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const openness = useMotionValue(0);
  const [open, setOpen] = useState(false);
  const [turned, setTurned] = useState(0); // leaves turned over to the left
  const [opened, setOpened] = useState(false); // once true, every page image loads; before that only the first spread
  const openBook = () => {
    setOpen(true);
    setOpened(true);
  };
  const close = () => {
    setOpen(false);
    setTurned(0);
  };

  // Closed: three-quarter view of the spine that follows the pointer. Open: almost face-on so the page reads.
  const rotateY = useSpring(useTransform([px, openness], ([p, o]: number[]) => (24 - p * 14) * (1 - o) + (-4 + p * 4) * o), {
    stiffness: 120,
    damping: 18,
  });
  const rotateX = useSpring(useTransform([py, openness], ([p, o]: number[]) => (-11 - p * 6) * (1 - o) + (2 - p * 3) * o), {
    stiffness: 120,
    damping: 18,
  });
  const coverAngle = useTransform(openness, [0, 1], [0, -138]);
  const shiftX = useTransform(openness, [0, 1], ["0%", "24%"]);
  // The camera sits above the closed book so the top page edge shows, and drops to eye level once it is open.
  const perspectiveOrigin = useTransform(openness, [0, 1], ["50% -70%", "50% 50%"]);

  useEffect(() => {
    const c = animate(openness, open ? 1 : 0, reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 16 });
    return () => c.stop();
  }, [open, openness, reduce]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setTurned((t) => Math.min(LEAVES.length, t + 1));
      if (e.key === "ArrowLeft") setTurned((t) => Math.max(0, t - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const steer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const u = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const v = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    px.set(u * 2 - 1);
    py.set(v * 2 - 1);
  };

  return (
    <div
      className="relative mx-auto w-[min(72vw,380px)]"
      onPointerMove={steer}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      {/* Open, the two pages are wider than a phone, so the book shrinks there to keep both in view. */}
      <div className={`relative pb-10 pl-10 pr-4 transition-transform duration-700 ${open ? "max-sm:scale-[0.66]" : ""}`}>
        {/* Contact shadow on the table */}
        <div
          className="pointer-events-none absolute inset-x-[6%] bottom-3 h-14 rounded-[50%] bg-[radial-gradient(closest-side,rgb(42_30_22/0.38),transparent)] blur-md"
          aria-hidden
        />
        <motion.div style={{ perspective: 1800, perspectiveOrigin }}>
          <motion.div
            className="b3 pointer-events-none relative [transform-style:preserve-3d]"
            style={{ rotateY, rotateX, x: shiftX }}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <BookBody />

            {/* Last page, under every leaf */}
            {/* Pages sit inside the boards, so every page is inset by the overhang (--o) except at the spine. */}
            <div className="relative aspect-[2/3]" style={{ transform: `translateZ(-${LEAVES.length + 2}px)` }} inert={!open}>
              <div className="pointer-events-auto absolute bottom-[var(--o)] left-0 right-[var(--o)] top-[var(--o)]">
                <BuyPage onRead={close} />
              </div>
            </div>

            {/* Turnable leaves, printed on both sides. Painted last-first so the first leaf is on top. */}
            {LEAVES.map((leaf, k) => ({ ...leaf, k }))
              .reverse()
              .map(({ key, label, front, back, k }) => {
                const isTurned = k < turned;
                const canTurn = k === turned; // the right-hand page on top
                const canReturn = k === turned - 1; // the left-hand page on top
                return (
                  <motion.div
                    key={key}
                    role="button"
                    tabIndex={open && (canTurn || canReturn) ? 0 : -1}
                    aria-label={isTurned ? "Turn back a page" : `Turn to ${label}`}
                    inert={!open}
                    onClick={() => {
                      if (canTurn) setTurned(k + 1);
                      else if (canReturn) setTurned(k);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (canTurn) setTurned(k + 1);
                        else if (canReturn) setTurned(k);
                      }
                    }}
                    className={`pointer-events-auto absolute bottom-[var(--o)] left-0 right-[var(--o)] top-[var(--o)] origin-left [transform-style:preserve-3d] ${canTurn || canReturn ? "cursor-pointer" : ""}`}
                    style={{ z: isTurned ? 0 : -1 - k }}
                    animate={{ rotateY: isTurned ? turnedAngle(k) : 0 }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 60, damping: 15 }}
                  >
                    <div className="absolute inset-0 [backface-visibility:hidden]">
                      <PdfPage img={front} side="right" show={opened || k === 0} />
                    </div>
                    <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                      <PdfPage img={back} side="left" show={opened} />
                    </div>
                  </motion.div>
                );
              })}

            {/* Cover leaf hinged on the spine */}
            <motion.div
              role="button"
              tabIndex={0}
              aria-expanded={open}
              aria-label={open ? "Close the book" : `Open ${book.title}`}
              onClick={() => (open ? close() : openBook())}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (open) close();
                  else openBook();
                }
              }}
              className="pointer-events-auto absolute inset-0 origin-left cursor-pointer [transform-style:preserve-3d] focus-visible:outline-offset-8"
              style={{ rotateY: coverAngle }}
            >
              <div className="absolute inset-0 [backface-visibility:hidden]">
                <BookCover />
                <span className="b3-gloss" aria-hidden />
              </div>
              <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <PdfPage img={COVER_INSIDE} side="left" />
              </div>
              <FrontBoardEdges />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <div className="annot mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 pl-10">
        {open ? (
          <>
            <span>Click the right page to turn it, the left page to go back</span>
            <button type="button" onClick={close} className="underline underline-offset-4 hover:text-ink">
              Close the book
            </button>
          </>
        ) : (
          "Click the book to open it"
        )}
      </div>
    </div>
  );
}
