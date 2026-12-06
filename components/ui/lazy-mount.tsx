"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/** How far ahead of the screen the real thing is put in, so it is built and
    settled well before anyone scrolls to it */
const AHEAD = "1200px 0px";

/**
 * Holds a heavy part of a page back until the reader is near it. Until then
 * only an empty box of about its size is on the page, so the browser has
 * nothing of it to build, style, lay out or fetch fonts for while the page
 * opens. `children` can be server rendered parts: they come with the page
 * and are put in when wanted, with no second request.
 *
 * `id` is the anchor the part answers to. The box carries it while the part
 * is out, so a link to it still lands in the right place, and a page opened
 * on that anchor puts the part in at once. Give the part the same id.
 */
export function LazyMount({
  children,
  id,
  className,
}: {
  children: ReactNode;
  id?: string;
  /** Sizes the box: the part's usual height on each screen */
  className?: string;
}) {
  const [near, setNear] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (near || !el) {
      return;
    }
    const wanted = () => id !== undefined && window.location.hash === `#${id}`;
    if (wanted() || !("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
        }
      },
      { rootMargin: AHEAD }
    );
    watch.observe(el);
    const onHash = () => {
      if (wanted()) {
        setNear(true);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      watch.disconnect();
      window.removeEventListener("hashchange", onHash);
    };
  }, [near, id]);

  if (near) {
    return children;
  }
  return <div aria-hidden="true" className={className} id={id} ref={box} />;
}
