import registry from "@/registry.json";
import { INTERFACE_DOCS } from "./component-docs/interface";
import { MOTION_DOCS } from "./component-docs/motion";
import { PRINT_DOCS } from "./component-docs/print";
import type {
  ComponentDoc,
  ComponentDocExtra,
  RegistryItem,
} from "./component-docs/types";

// Docs for the shadcn registry at /components. Files, dependencies and
// descriptions come from registry.json, so the docs and the published JSON
// cannot drift apart; usage and props are written here.

export const REGISTRY_URL = "https://jiaweing.com/r";
export const REGISTRY_NAMESPACE = "@jiaweing";

export type {
  ComponentDoc,
  PropRow,
  PropTable,
} from "./component-docs/types";

const EXTRA: Record<string, ComponentDocExtra> = {
  ...PRINT_DOCS,
  ...MOTION_DOCS,
  ...INTERFACE_DOCS,
};

export const COMPONENT_DOCS: ComponentDoc[] = (
  registry.items as unknown as RegistryItem[]
).map((item) => {
  const extra = EXTRA[item.name];
  if (!extra) {
    throw new Error(`No docs for registry item ${item.name}`);
  }
  return {
    ...extra,
    name: item.name,
    title: item.title,
    description: item.description,
    type: item.type,
    dependencies: item.dependencies ?? [],
    registryDependencies: item.registryDependencies ?? [],
    files: item.files,
  };
});

export const GROUPS = ["Print", "Motion", "Interface"] as const;

export function getComponentDoc(name: string) {
  return COMPONENT_DOCS.find((doc) => doc.name === name);
}

/** Where shadcn puts a registry file in the user's project, by default */
export function installedPath(file: { path: string; type: string }) {
  const base = file.path.split("/").pop() ?? file.path;
  if (file.type === "registry:ui") {
    return `components/ui/${base}`;
  }
  if (file.type === "registry:lib") {
    return `lib/${base}`;
  }
  if (file.type === "registry:hook") {
    return `hooks/${base}`;
  }
  return `components/${base}`;
}

const LIB_IMPORT = /@\/registry\/jiaweing\/lib\/([\w-]+)/g;
const TS_EXTENSION = /\.tsx?$/;

/** Rewrites registry imports to the paths they get after install */
export function toInstalledSource(source: string) {
  let out = source.replace(LIB_IMPORT, "@/lib/$1");
  for (const doc of COMPONENT_DOCS) {
    const main = doc.files[0];
    if (!main) {
      continue;
    }
    const target = installedPath(main).replace(TS_EXTENSION, "");
    out = out.replaceAll(
      `@/registry/jiaweing/${doc.name}/${doc.name}`,
      `@/${target}`
    );
  }
  return out;
}

export function addCommand(pm: PackageManager, target: string) {
  return `${PM_RUNNERS[pm]} shadcn@latest add ${target}`;
}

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

export function installDepsCommand(pm: PackageManager, deps: string[]) {
  return `${PM_INSTALL[pm]} ${deps.join(" ")}`;
}
