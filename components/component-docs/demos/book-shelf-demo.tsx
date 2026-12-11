import {
  BookShelf,
  type ShelfBook,
} from "@/registry/jiaweing/book-shelf/book-shelf";

const GOODREADS = "https://www.goodreads.com/book/show/";

// Books from the shelf on the home page of this site
const BOOKS: ShelfBook[] = [
  {
    title: "Rich Dad Poor Dad",
    author: "Robert Kiyosaki",
    cover: "/images/books/rich-dad-poor-dad.jpg",
    color: "#7c3aed",
    href: `${GOODREADS}69571.Rich_Dad_Poor_Dad`,
    badge: "reading",
  },
  {
    title: "Zero to One",
    author: "Peter Thiel",
    cover: "/images/books/zero-to-one.jpg",
    color: "#2563eb",
    href: `${GOODREADS}18050143-zero-to-one`,
  },
  {
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    cover: "/images/books/thinking-fast-and-slow.jpg",
    color: "#4f46e5",
    href: `${GOODREADS}11468377-thinking-fast-and-slow`,
    badge: "reading",
  },
  {
    title: "The Subtle Art of Not Giving a F*ck",
    author: "Mark Manson",
    cover: "/images/books/the-subtle-art-of-not-giving-a-f-ck.jpg",
    color: "#ea580c",
    href: `${GOODREADS}28257707-the-subtle-art-of-not-giving-a-f-ck`,
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    cover: "/images/books/atomic-habits.jpg",
    color: "#eab308",
    href: `${GOODREADS}40121378-atomic-habits`,
  },
  {
    title: "The Almanack of Naval Ravikant",
    author: "Eric Jorgenson",
    cover: "/images/books/the-almanack-of-naval-ravikant.jpg",
    color: "#0f172a",
    href: `${GOODREADS}54366650-the-almanack-of-naval-ravikant`,
  },
  {
    title: "Start Marketing the Day You Start Coding",
    author: "Rob Walling",
    cover: "/images/books/start-marketing-the-day-you-start-coding.jpg",
    color: "#e11d48",
    href: `${GOODREADS}52545626-start-marketing-the-day-you-start-coding`,
  },
  {
    title: "The Psychology of Money",
    author: "Morgan Housel",
    cover: "/images/books/the-psychology-of-money.jpg",
    color: "#059669",
    href: `${GOODREADS}41881472-the-psychology-of-money`,
  },
  {
    title: "Million Dollar Weekend",
    author: "Noah Kagan",
    cover:
      "/images/books/million-dollar-weekend-the-surprising-secrets-to-starting-your-business.jpg",
    color: "#84cc16",
    href: `${GOODREADS}145624504-million-dollar-weekend`,
  },
];

export default function BookShelfDemo() {
  return (
    <div className="w-full py-8">
      <BookShelf
        bend={40}
        books={BOOKS}
        bookWidth={132}
        gap={24}
        label="Books from this site"
        linkLabel="View on Goodreads"
        peek
      />
    </div>
  );
}
