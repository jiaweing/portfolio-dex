import { PassportBook } from "@/components/passport/passport-book";
import { generateMetadata } from "@/lib/metadata";

export const metadata = generateMetadata({
  title: "Passport",
  description:
    "Every city my 2025 Wrapped logged, stamped into a passport, from Glasgow to Rome.",
  url: "/passport",
});

export default function PassportPage() {
  return <PassportBook />;
}
