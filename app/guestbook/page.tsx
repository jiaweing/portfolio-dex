import { GuestbookBook } from "@/components/guestbook/guestbook-book";
import { FadeIn } from "@/components/ui/fade-in";
import { generateMetadata } from "@/lib/metadata";

export const metadata = generateMetadata({
  title: "Guestbook",
  description: "Sign the guestbook and leave your mark anywhere on its pages.",
  url: "/guestbook",
});

export default function GuestbookPage() {
  return (
    <FadeIn>
      <GuestbookBook />
    </FadeIn>
  );
}
