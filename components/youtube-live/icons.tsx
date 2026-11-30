// Glyphs the YouTube live widgets share: the YouTube logo and the pulsing
// "live" dot.

export function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

const DOT_TONES = {
  green: { ping: "bg-green-400", solid: "bg-green-500" },
  red: { ping: "bg-red-400", solid: "bg-red-500" },
};

// A solid dot with a ping ring. `position` places the wrapper, `size` sets
// both the wrapper and dot size, `solidClassName` adds to the solid dot.
export function LivePingDot({
  position,
  size,
  tone,
  solidClassName,
}: {
  position: string;
  size: string;
  tone: keyof typeof DOT_TONES;
  solidClassName?: string;
}) {
  const { ping, solid } = DOT_TONES[tone];
  return (
    <span className={`${position} flex ${size}`}>
      <span
        className={`absolute inline-flex h-full w-full animate-ping rounded-full ${ping} opacity-75`}
      />
      <span
        className={`relative inline-flex ${size} rounded-full ${solid}${solidClassName ? ` ${solidClassName}` : ""}`}
      />
    </span>
  );
}
