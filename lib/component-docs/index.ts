import registry from "@/registry.json";
import { DATA_DOCS } from "./data";
import { DATA_DOCS_2 } from "./data-2";
import { DECOR_DOCS } from "./decor";
import { DECOR_MORE_DOCS } from "./decor-more";
import { DRAWER_DOCS } from "./drawers";
import { INTERFACE_DOCS } from "./interface";
import { MEDIA_DOCS } from "./media";
import { MEDIA_DOCS_2 } from "./media-2";
import { MOTION_DOCS } from "./motion";
import { PARTS_DOCS } from "./parts";
import { PRINT_DOCS } from "./print";
import { READING_DOCS } from "./reading";
import { READING_DOCS_2 } from "./reading-2";
import { ROOM_PART_DOCS } from "./room-parts";
import { SECTIONS_DOCS } from "./sections";
import { SECTIONS_DOCS_2 } from "./sections-2";
import { STYLE_DOCS } from "./styles";
import type {
  ComponentDoc,
  ComponentDocExtra,
  RegistryCss,
  RegistryFile,
  RegistryItem,
} from "./types";

// Docs for the shadcn registry at /ui. Files, dependencies and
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
  ...READING_DOCS,
  ...PARTS_DOCS,
  ...DECOR_MORE_DOCS,
  ...DATA_DOCS,
  ...SECTIONS_DOCS,
  ...DATA_DOCS_2,
  ...READING_DOCS_2,
  ...SECTIONS_DOCS_2,
  ...MEDIA_DOCS,
  ...MEDIA_DOCS_2,
  ...DRAWER_DOCS,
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
  "Reading",
  "Data",
  "Play",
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

/** The folders shadcn's target placeholders stand for, with the default
    aliases. A project with its own aliases gets the files there instead. */
const TARGET_FOLDERS: [placeholder: string, folder: string][] = [
  ["@components/", "components/"],
  ["@ui/", "components/ui/"],
  ["@lib/", "lib/"],
  ["@hooks/", "hooks/"],
];

/** Where shadcn puts a registry file in the user's project: its own target
    when it has one, otherwise the default for its type */
export function installedPath(file: RegistryFile) {
  const { target } = file;
  if (target) {
    const alias = TARGET_FOLDERS.find(([start]) => target.startsWith(start));
    return alias ? `${alias[1]}${target.slice(alias[0].length)}` : target;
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
