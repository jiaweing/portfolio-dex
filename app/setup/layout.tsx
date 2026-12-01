import "./setup.css";

export default function SetupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10"
      data-setup
    >
      {children}
    </div>
  );
}
