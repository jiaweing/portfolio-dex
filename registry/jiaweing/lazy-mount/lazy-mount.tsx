"use client";

import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

interface LazyMountProps {
  /** The heavy part. It can be server rendered: it comes with the page and is put in when wanted. */
  children: ReactNode;
  /** The anchor the part answers to. Give the part the same id. */
  id?: string;
  /** Sizes the empty box: the part's usual height on each screen */
  className?: string;
  /** How far ahead of the screen the part is put in, as an IntersectionObserver rootMargin */
  rootMargin?: string;
  /** A scrolling box to watch in place of the window */
  root?: RefObject<Element | null>;
  /** Called once, when the part is put in */
  onMount?: () => void;
}

/**
 * Holds a heavy part of a page back until the reader is near it. Until then
 * only an empty box of about its size is on the page, so the browser has
 * nothing of it to build, style, lay out or fetch fonts for while the page
 * opens. `children` can be server rendered parts: they come with the page
 * and are put in when wanted, with no second request.
 *
 * `id` is the anchor the part answers to. The box carries it while the part
 * is out, so a link to it still lands in the right place, and a page opened
 * on that anchor puts the part in at once.
 */
function LazyMount({
  children,
  id,
  className,
  rootMargin = "1200px 0px",
  root,
  onMount,
}: LazyMountProps) {
  const [near, setNear] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  // Read through a ref, so a new callback on every render does not restart the watch
  const mounted = useRef(onMount);

  useEffect(() => {
    mounted.current = onMount;
  });

  useEffect(() => {
    const el = box.current;
    if (near || !el) {
      return;
    }
    const show = () => {
      setNear(true);
      mounted.current?.();
    };
    const wanted = () => id !== undefined && window.location.hash === `#${id}`;
    // A browser that cannot watch gets the part straight away
    if (wanted() || !("IntersectionObserver" in window)) {
      show();
      return;
    }
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          show();
        }
      },
      { root: root?.current ?? null, rootMargin }
    );
    watch.observe(el);
    const onHash = () => {
      if (wanted()) {
        show();
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      watch.disconnect();
      window.removeEventListener("hashchange", onHash);
    };
  }, [near, id, root, rootMargin]);

  if (near) {
    return children;
  }
  return (
    <div
      aria-hidden="true"
      className={cn(className)}
      data-slot="lazy-mount"
      id={id}
      ref={box}
    />
  );
}

export { LazyMount, type LazyMountProps };
