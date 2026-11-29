import { ThemeToggle } from "@/registry/jiaweing/theme-toggle/theme-toggle";

export default function ThemeToggleDemo() {
  return (
    <div className="flex items-center gap-3">
      <ThemeToggle className="border" />
      <p className="text-muted-foreground text-sm">
        Click to cycle system, light and dark
      </p>
    </div>
  );
}
