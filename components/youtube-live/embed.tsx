import { cn } from "@/lib/utils";
import { EMBED_ALLOW_SHARE, embedUrl } from "@/lib/youtube-live";

// A full-width 16:9 YouTube player. With `show` false the frame keeps its
// space but no iframe loads.
export function YouTubeEmbed({
  videoId,
  query,
  title,
  className,
  show = true,
}: {
  videoId: string | null;
  query: string;
  title: string;
  className?: string;
  show?: boolean;
}) {
  return (
    <div
      className={cn("relative w-full", className)}
      style={{ paddingTop: "56.25%" }}
    >
      {show && (
        <iframe
          allow={EMBED_ALLOW_SHARE}
          allowFullScreen
          className="absolute inset-0 h-full w-full"
          src={embedUrl(videoId, query)}
          title={title}
        />
      )}
    </div>
  );
}
