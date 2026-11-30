// The shadcn add and dependency install commands, per package manager.

export const PACKAGE_MANAGERS = ["npx", "pnpm", "bun", "yarn"] as const;
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

const PM_RUNNERS: Record<PackageManager, string> = {
  npx: "npx",
  pnpm: "pnpm dlx",
  bun: "bunx --bun",
  yarn: "yarn dlx",
};

const PM_INSTALL: Record<PackageManager, string> = {
  npx: "npm install",
  pnpm: "pnpm add",
  bun: "bun add",
  yarn: "yarn add",
};

export function addCommand(pm: PackageManager, target: string) {
  return `${PM_RUNNERS[pm]} shadcn@latest add ${target}`;
}

export function installDepsCommand(pm: PackageManager, deps: string[]) {
  return `${PM_INSTALL[pm]} ${deps.join(" ")}`;
}
