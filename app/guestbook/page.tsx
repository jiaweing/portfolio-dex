import { GuestbookBook } from "@/components/guestbook/guestbook-book";
import { FadeIn } from "@/components/ui/fade-in";
import { dynamicOgImage, generateMetadata } from "@/lib/metadata";

export const metadata = generateMetadata({
  title: "Guestbook",
  description: "Sign the guestbook and leave your mark anywhere on its pages.",
  url: "/guestbook",
  image: dynamicOgImage({
    title: "Guestbook",
    subtitle: "Sign the guestbook and leave your mark anywhere on its pages.",
  }),
});

export default function GuestbookPage() {
  return (
    <FadeIn>
      <GuestbookBook />
    </FadeIn>
  );
}
