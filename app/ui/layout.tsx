import { DocsSidebar } from "@/components/component-docs/docs-sidebar";

export default function ComponentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // One column that never grows past the screen on phones: the phone link
    // row in the sidebar is as wide as all its links and scrolls on its own
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[190px_minmax(0,1fr)] md:gap-10">
      <aside className="min-w-0">
        <DocsSidebar />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
