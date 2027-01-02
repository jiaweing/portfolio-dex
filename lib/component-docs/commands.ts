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

/** The same command written for every package manager */
export function everyManager(make: (pm: PackageManager) => string) {
  return Object.fromEntries(
    PACKAGE_MANAGERS.map((pm) => [pm, make(pm)])
  ) as Record<PackageManager, string>;
}

export function addCommand(pm: PackageManager, target: string) {
  return `${PM_RUNNERS[pm]} shadcn@latest add ${target}`;
}

/** Writes a registry's namespace into components.json, which shadcn needs
    once before it can install by name. The quotes keep PowerShell from
    reading the @ and the braces as its own syntax. */
export function addRegistryCommand(
  pm: PackageManager,
  namespace: string,
  url: string
) {
  return `${PM_RUNNERS[pm]} shadcn@latest registry add "${namespace}=${url}/{name}.json"`;
}

export function installDepsCommand(pm: PackageManager, deps: string[]) {
  return `${PM_INSTALL[pm]} ${deps.join(" ")}`;
}
