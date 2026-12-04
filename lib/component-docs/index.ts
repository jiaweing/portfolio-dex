import registry from "@/registry.json";
import { DECOR_DOCS } from "./decor";
import { INTERFACE_DOCS } from "./interface";
import { MOTION_DOCS } from "./motion";
import { PRINT_DOCS } from "./print";
import { ROOM_PART_DOCS } from "./room-parts";
import { STYLE_DOCS } from "./styles";
import type {
  ComponentDoc,
  ComponentDocExtra,
  RegistryCss,
  RegistryFile,
  RegistryItem,
} from "./types";

// Docs for the shadcn registry at /components. Files, dependencies and
// descriptions come from registry.json, so the docs and the published JSON
// cannot drift apart; usage and props are written here.

export const REGISTRY_URL = "https://jiaweing.com/r";
export const REGISTRY_NAMESPACE = "@jiaweing";

const EXTRA: Record<string, ComponentDocExtra> = {
  ...STYLE_DOCS,
  ...PRINT_DOCS,
  ...MOTION_DOCS,
  ...INTERFACE_DOCS,
  ...DECOR_DOCS,
  ...ROOM_PART_DOCS,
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
    files: item.files ?? [],
    css: item.css,
  };
});

export const GROUPS = [
  "Styles",
  "Print",
  "Motion",
  "Interface",
  "Decor",
] as const;

/** A registry item's css field as the stylesheet text it installs */
export function cssToText(css: RegistryCss, indent = ""): string {
  const entries = Object.entries(css);
  const flat = entries.every(([, body]) => typeof body === "string");
  return entries
    .map(([selector, body]) =>
      typeof body === "string"
        ? `${indent}${selector}: ${body};`
        : `${indent}${selector} {\n${cssToText(body, `${indent}  `)}\n${indent}}`
    )
    .join(flat ? "\n" : "\n\n");
}

export function getComponentDoc(name: string) {
  return COMPONENT_DOCS.find((doc) => doc.name === name);
}

/** Where shadcn puts a registry file in the user's project: its own target
    when it has one, otherwise the default for its type */
export function installedPath(file: RegistryFile) {
  if (file.target) {
    return file.target;
  }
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

/** Every registry file's import path, closing quote included so one path
    never matches the start of a longer one, and where it lands on install */
const INSTALLED_IMPORTS = new Map(
  COMPONENT_DOCS.flatMap((doc) =>
    doc.files.map((file) => [
      `@/${file.path.replace(TS_EXTENSION, "")}"`,
      `@/${installedPath(file).replace(TS_EXTENSION, "")}"`,
    ])
  )
);

/** Rewrites registry imports to the paths they get after install */
export function toInstalledSource(source: string) {
  let out = source.replace(LIB_IMPORT, "@/lib/$1");
  for (const [from, to] of INSTALLED_IMPORTS) {
    out = out.replaceAll(from, to);
  }
  return out;
}
