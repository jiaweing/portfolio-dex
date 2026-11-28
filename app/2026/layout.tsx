import { U26Chrome } from "@/components/u26-chrome/u26-chrome";

// The site chrome (header controls, search, the egg menu, the avatar) wears
// the 2026 Wrapped print on this route only
export default function Wrapped2026Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {children}
      <U26Chrome />
    </>
  );
}
