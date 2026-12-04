import { book } from "@/content/book";
import { BookCover } from "./book-cover";

// The hardcover as a box: everything behind the front board. Faces and sizes live in globals.css (.b3-*).
// The front board itself is left to the caller, because the hero hinges it open.

const CREAM = "#f5f2ea";
// The front board's edge follows the cover: cream, then the dark edition band at the foot.
const COVER_EDGE = "linear-gradient(180deg, #ebe6da 0 89%, #3e2a21 89%)";

export function BookBody() {
  return (
    <>
      <span className="b3-face b3-back" aria-hidden />
      <span className="b3-face b3-edge-r" style={{ "--z": "calc(-1 * (var(--t) - var(--b)))" } as React.CSSProperties} aria-hidden />
      <span className="b3-face b3-edge-t" style={{ "--z": "calc(-1 * (var(--t) - var(--b)))" } as React.CSSProperties} aria-hidden />
      <span className="b3-face b3-edge-b" style={{ "--z": "calc(-1 * (var(--t) - var(--b)))" } as React.CSSProperties} aria-hidden />
      <span className="b3-face b3-fore" aria-hidden />
      <span className="b3-face b3-head" aria-hidden />
      <span className="b3-face b3-tail" aria-hidden />
      <Spine />
    </>
  );
}

// Edges of the front board. Rendered inside whatever carries the cover, so they swing with it.
export function FrontBoardEdges() {
  return (
    <>
      <span className="b3-face b3-edge-r" style={{ "--edge": COVER_EDGE } as React.CSSProperties} aria-hidden />
      <span className="b3-face b3-edge-t" style={{ "--edge": "#ebe6da" } as React.CSSProperties} aria-hidden />
      <span className="b3-face b3-edge-b" style={{ "--edge": "#3e2a21" } as React.CSSProperties} aria-hidden />
    </>
  );
}

// Type is sized in cqh (spine height), so the lettering fits a hero-size book and a small one in the stack alike.
function Spine() {
  return (
    <span
      className="b3-face b3-spine flex flex-col items-center justify-between overflow-hidden py-[4cqh] text-[#f5f2ea] [container-type:size]"
      aria-hidden
    >
      <span className="h-px w-[62%] bg-[#b39552]" />
      <span className="flex min-h-0 flex-1 items-center gap-[1.6cqh] whitespace-nowrap py-[5cqh] [writing-mode:vertical-rl]">
        <span className="text-[2.6cqh] font-extrabold uppercase tracking-[0.1em]">{book.title}</span>
        <span className="text-[1.8cqh] text-[#b39552]">—</span>
        <span className="text-[1.75cqh] font-semibold uppercase tracking-[0.18em] opacity-80">100 ChatGPT prompts</span>
      </span>
      <span className="text-[1.4cqh] font-bold uppercase tracking-[0.16em] [writing-mode:vertical-rl]" style={{ color: CREAM }}>
        {book.publisher}
      </span>
      <span className="mt-[3cqh] h-px w-[62%] bg-[#b39552]" />
    </span>
  );
}

// A closed book with nothing hinged: the stack in the pricing block uses this.
export function ClosedBook({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`b3 relative [transform-style:preserve-3d] ${className}`} style={style}>
      <BookBody />
      <div className="relative">
        <BookCover />
        <span className="b3-gloss" aria-hidden />
      </div>
      <FrontBoardEdges />
    </div>
  );
}
