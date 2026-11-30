/* Scroll-in reveals built from one shape: a parent that staggers its
   children in, and children that fade in while rising into place. */

/** Soft ease-out shared by the fade-up reveals */
export const REVEAL_EASE: [number, number, number, number] = [
  0.21, 0.47, 0.32, 0.98,
];

/** Parent variants: fades in, then starts each child `stagger` seconds apart after `delay` */
export function staggerVariants(stagger: number, delay: number) {
  return {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };
}

/** Child variants: fades in while rising `rise` px over `duration` seconds */
export function fadeUpVariants(rise: number, duration: number) {
  return {
    hidden: { opacity: 0, y: rise },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration, ease: REVEAL_EASE },
    },
  };
}
