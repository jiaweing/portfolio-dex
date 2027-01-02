"use client";

import {
  type CSSProperties,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaDescription,
  CredenzaTitle,
} from "@/components/ui/credenza";
import { cn } from "@/lib/utils";
import { useDragScroll } from "@/registry/jiaweing/book-shelf/use-drag-scroll";

/** One book on the shelf. */
interface ShelfBook {
  /** Stable key. Falls back to the title. */
  id?: string;
  /** Title, shown under the cover. */
  title: string;
  /** Author, shown under the title. */
  author?: string;
  /** Cover image URL. Without one the cover is a plain colour with the title on it. */
  cover?: string;
  /** Cover colour: shows while the image loads, and fills a cover that has no image. */
  color?: string;
  /** Where the book leads. An http link opens in a new tab. */
  href?: string;
  /** Short word in a pill under the author, such as "reading". */
  badge?: string;
  /** A few words about the book, shown in the peek dialog. */
  note?: ReactNode;
}

interface BookShelfProps {
  /** The books, in shelf order. */
  books: ShelfBook[];
  /** Cover width in px. */
  bookWidth?: number;
  /** Space between covers in px. */
  gap?: number;
  /** How far the covers sink at the edges of the shelf, in px. 0 keeps the row flat. */
  bend?: number;
  /** Repeat the books so the shelf never ends. */
  loop?: boolean;
  /** Pressing a book opens it in a dialog instead of following its link. */
  peek?: boolean;
  /** Runs when a book is pressed. */
  onSelect?: (book: ShelfBook) => void;
  /** Text of the link inside the peek dialog. */
  linkLabel?: string;
  /** Name of the shelf for screen readers. */
  label?: string;
  /** Extra classes for the outer section. */
  className?: string;
}

const EXTERNAL = /^https?:\/\//;
const ITEM_SELECTOR = "[data-book-shelf-item]";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
// A short shelf in a wide box is repeated, but not without end
const MAX_SIDE_COPIES = 12;
const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background";

function linkTarget(href: string) {
  return EXTERNAL.test(href)
    ? { rel: "noopener noreferrer", target: "_blank" }
    : {};
}

interface BookCoverProps {
  book: ShelfBook;
  className?: string;
}

function BookCover({ book, className }: BookCoverProps) {
  return (
    <span
      className={cn(
        "relative block aspect-[2/3] w-full overflow-hidden rounded-r-lg rounded-l-[3px] bg-muted text-foreground shadow-[0_14px_28px_-14px_rgb(0_0_0/0.5)]",
        // White reads on any cover colour dark enough to be a book
        book.color && "bg-(--book-color) text-white",
        className
      )}
      style={{ "--book-color": book.color } as CSSProperties}
    >
      {book.cover ? (
        // biome-ignore lint/performance/noImgElement: works outside Next.js too
        <img
          alt=""
          className="size-full object-cover"
          draggable={false}
          loading="lazy"
          src={book.cover}
        />
      ) : (
        <span className="flex size-full flex-col justify-between p-[10%]">
          <span className="font-semibold text-sm leading-tight">
            {book.title}
          </span>
          {book.author ? (
            <span className="text-xs opacity-70">{book.author}</span>
          ) : null}
        </span>
      )}
      {/* The shade of the spine, down the left edge */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/25 via-black/5 to-white/10"
      />
    </span>
  );
}

interface ShelfItemProps {
  book: ShelfBook;
  /** Only the middle copy of the loop takes the Tab key. */
  focusable: boolean;
  peek: boolean;
  onPress?: (book: ShelfBook) => void;
}

function ShelfItem({ book, focusable, peek, onPress }: ShelfItemProps) {
  const className = cn("group block w-full rounded-md text-left", FOCUS_RING);
  const tabIndex = focusable ? undefined : -1;
  const body = (
    <>
      <BookCover
        book={book}
        className="transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transition-none"
      />
      <span className="mt-3 block min-w-0">
        <span className="block truncate font-semibold text-sm leading-tight">
          {book.title}
        </span>
        {book.author ? (
          <span className="mt-0.5 block truncate text-muted-foreground text-xs">
            {book.author}
          </span>
        ) : null}
        {book.badge ? (
          <span className="mt-1.5 inline-block rounded-full bg-primary px-2 py-0.5 font-semibold text-[10px] text-primary-foreground">
            {book.badge}
          </span>
        ) : null}
      </span>
    </>
  );

  if (book.href && !peek) {
    return (
      <a
        className={className}
        draggable={false}
        href={book.href}
        onClick={() => onPress?.(book)}
        tabIndex={tabIndex}
        {...linkTarget(book.href)}
      >
        {body}
      </a>
    );
  }
  if (onPress) {
    return (
      <button
        className={cn(className, "cursor-pointer")}
        onClick={() => onPress(book)}
        tabIndex={tabIndex}
        type="button"
      >
        {body}
      </button>
    );
  }
  return <div className={className}>{body}</div>;
}

/**
 * A row of book covers on a gentle arc: drag it, swipe it or Tab through it,
 * and it loops for ever. The arc is an idea seen in React Bits'
 * CircularGallery; the code here is plain DOM and native scrolling, no WebGL.
 */
function BookShelf({
  books,
  bookWidth = 180,
  gap = 32,
  bend = 80,
  loop = true,
  peek = false,
  onSelect,
  linkLabel = "Open book page",
  label = "Books",
  className,
}: BookShelfProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [side, setSide] = useState(1);
  const [peeked, setPeeked] = useState<ShelfBook | null>(null);
  const [open, setOpen] = useState(false);

  const step = bookWidth + gap;
  const oneSet = books.length * step;
  // Copies of the list on each side of the middle one
  const middle = loop ? side : 0;
  const copies = Array.from({ length: middle * 2 + 1 }, (_, n) => n);

  // Places the covers on the arc, and keeps the scroll inside the middle copy
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }
    let frame = 0;

    const fit = () => {
      // Enough copies that the loop jump never shows an empty edge
      const reach = scroller.clientWidth / 2 + step;
      const wanted = oneSet > 0 ? Math.ceil(reach / oneSet) : 1;
      setSide(Math.min(MAX_SIDE_COPIES, Math.max(1, wanted)));
    };

    const layout = () => {
      frame = 0;
      const half = scroller.clientWidth / 2;
      let left = scroller.scrollLeft;
      if (middle > 0 && oneSet > 0) {
        // Every copy looks the same, so a jump of one whole set is not seen
        const low = middle * oneSet - step / 2;
        if (left < low) {
          left += oneSet;
          scroller.scrollLeft = left;
        } else if (left >= low + oneSet) {
          left -= oneSet;
          scroller.scrollLeft = left;
        }
      }
      const radius = bend > 0 ? (half * half + bend * bend) / (2 * bend) : 0;
      let index = 0;
      for (const child of Array.from(scroller.children)) {
        if (child instanceof HTMLElement) {
          const x = Math.min(Math.abs(index * step - left), half);
          const drop =
            radius > 0 ? radius - Math.sqrt(radius * radius - x * x) : 0;
          child.style.transform = `translateY(${drop.toFixed(1)}px)`;
        }
        index += 1;
      }
    };

    const schedule = () => {
      if (frame === 0) {
        frame = requestAnimationFrame(layout);
      }
    };
    const onResize = () => {
      fit();
      schedule();
    };
    // A book reached with the Tab key comes to the middle of the shelf
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Element && target.matches(":focus-visible"))) {
        return;
      }
      const item = target.closest(ITEM_SELECTOR);
      const index = item ? Array.from(scroller.children).indexOf(item) : -1;
      if (index < 0) {
        return;
      }
      const reduced = window.matchMedia(REDUCED_MOTION).matches;
      scroller.scrollTo({
        behavior: reduced ? "auto" : "smooth",
        left: index * step,
      });
    };

    fit();
    scroller.scrollLeft = middle * oneSet;
    layout();
    scroller.addEventListener("scroll", schedule, { passive: true });
    scroller.addEventListener("focusin", onFocusIn);
    const observer = new ResizeObserver(onResize);
    observer.observe(scroller);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", schedule);
      scroller.removeEventListener("focusin", onFocusIn);
      observer.disconnect();
    };
  }, [bend, middle, oneSet, step]);

  // Mouse drag with a little glide; touch and trackpads scroll natively
  useDragScroll(scrollerRef);

  const press = (book: ShelfBook) => {
    onSelect?.(book);
    if (peek) {
      setPeeked(book);
      setOpen(true);
    }
  };
  const pressable = peek || onSelect !== undefined;

  return (
    <section
      aria-label={label}
      className={cn("relative w-full overflow-hidden", className)}
      data-slot="book-shelf"
    >
      <div
        className="flex cursor-grab select-none gap-(--shelf-gap) overflow-x-auto overflow-y-hidden px-[calc(50%_-_var(--shelf-book)_/_2)] pt-3 pb-(--shelf-bend) [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
        ref={scrollerRef}
        style={
          {
            "--shelf-bend": `${bend + 16}px`,
            "--shelf-book": `${bookWidth}px`,
            "--shelf-gap": `${gap}px`,
          } as CSSProperties
        }
      >
        {copies.map((copy) =>
          books.map((book) => (
            <div
              aria-hidden={copy === middle ? undefined : true}
              className="w-(--shelf-book) shrink-0 will-change-transform"
              data-book-shelf-item=""
              key={`${copy}:${book.id ?? book.title}`}
            >
              <ShelfItem
                book={book}
                focusable={copy === middle}
                onPress={pressable ? press : undefined}
                peek={peek}
              />
            </div>
          ))
        )}
      </div>

      {peek ? (
        <Credenza onOpenChange={setOpen} open={open}>
          <CredenzaContent className="sm:max-w-sm">
            {peeked ? (
              <CredenzaBody className="pt-4 md:pt-0">
                <div className="flex flex-col items-center gap-4 text-center">
                  <BookCover book={peeked} className="w-40" />
                  <div className="space-y-1">
                    <CredenzaTitle>{peeked.title}</CredenzaTitle>
                    <CredenzaDescription
                      className={peeked.author ? undefined : "sr-only"}
                    >
                      {peeked.author ?? peeked.title}
                    </CredenzaDescription>
                  </div>
                  {peeked.note ? (
                    <div className="text-muted-foreground text-sm leading-relaxed">
                      {peeked.note}
                    </div>
                  ) : null}
                  {peeked.href ? (
                    <a
                      className={cn(
                        "rounded-full bg-foreground px-4 py-2 font-medium text-background text-sm",
                        FOCUS_RING
                      )}
                      href={peeked.href}
                      {...linkTarget(peeked.href)}
                    >
                      {linkLabel}
                    </a>
                  ) : null}
                </div>
              </CredenzaBody>
            ) : null}
          </CredenzaContent>
        </Credenza>
      ) : null}
    </section>
  );
}

export { BookShelf, type BookShelfProps, type ShelfBook };
