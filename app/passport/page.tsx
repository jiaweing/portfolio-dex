import { PassportBook } from "@/components/passport/passport-book";
import { generateMetadata } from "@/lib/metadata";
import { PASSPORT_FACTS } from "@/lib/passport-data";

export const metadata = generateMetadata({
  title: "Passport",
  description:
    "Every city my 2025 Wrapped logged, stamped into a passport, from Glasgow to Rome.",
  url: "/passport",
});

export default function PassportPage() {
  return (
    <div className="space-y-12">
      <div className="mx-auto flex max-w-2xl flex-col items-center space-y-4 text-center">
        <h1 className="font-bold text-3xl tracking-tighter sm:text-4xl md:text-5xl">
          Passport
        </h1>
        <p className="max-w-[36rem] text-muted-foreground leading-normal sm:text-lg">
          {PASSPORT_FACTS.places} places from my 2025 travels across{" "}
          {PASSPORT_FACTS.countries} countries, stamped where they landed.
        </p>
      </div>
      <PassportBook />
    </div>
  );
}
