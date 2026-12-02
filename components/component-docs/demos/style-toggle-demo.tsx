import { StyleToggle } from "@/registry/jiaweing/style-toggle/style-toggle";

export default function StyleToggleDemo() {
  return (
    <div className="flex items-center gap-3">
      <StyleToggle className="bg-muted" />
      <p className="text-muted-foreground text-sm">
        Switches this whole site between Wrapped and Classic
      </p>
    </div>
  );
}
