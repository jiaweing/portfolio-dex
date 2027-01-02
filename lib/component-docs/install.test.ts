import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  COMPONENT_DOCS,
  installedPath,
  REGISTRY_NAMESPACE,
  REGISTRY_URL,
  toInstalledSource,
} from ".";
import { addCommand, addRegistryCommand, everyManager } from "./commands";

test("installs by name, with the namespace set up once", () => {
  expect(
    everyManager((pm) => addCommand(pm, `${REGISTRY_NAMESPACE}/count-up`))
  ).toEqual({
    npx: "npx shadcn@latest add @jiaweing/count-up",
    pnpm: "pnpm dlx shadcn@latest add @jiaweing/count-up",
    bun: "bunx --bun shadcn@latest add @jiaweing/count-up",
    yarn: "yarn dlx shadcn@latest add @jiaweing/count-up",
  });
  expect(addRegistryCommand("npx", REGISTRY_NAMESPACE, REGISTRY_URL)).toBe(
    'npx shadcn@latest registry add "@jiaweing=https://jiaweing.com/r/{name}.json"'
  );
});

test("target placeholders read as the folders they stand for", () => {
  const file = { path: "registry/jiaweing/x/x.ts", type: "registry:component" };
  expect(installedPath(file)).toBe("components/x.ts");
  expect(installedPath({ ...file, target: "@components/room/x.ts" })).toBe(
    "components/room/x.ts"
  );
  expect(installedPath({ ...file, target: "@ui/x.ts" })).toBe(
    "components/ui/x.ts"
  );
  expect(installedPath({ ...file, target: "app/x.ts" })).toBe("app/x.ts");
});

test("no file of the registry shows an unresolved placeholder", () => {
  for (const doc of COMPONENT_DOCS) {
    for (const file of doc.files) {
      expect(installedPath(file).startsWith("@")).toBe(false);
    }
  }
  expect(
    toInstalledSource('import { Room } from "@/registry/jiaweing/room/room";')
  ).toBe('import { Room } from "@/components/room/room";');
});

// shadcn rewrites "@/registry/..." in an import, but leaves the wrong path in
// an "export ... from", which then points at nothing in the user's project
const REEXPORT = /^export [^;]*? from "@\/registry\//m;

test("no file passes on exports straight from another registry file", () => {
  const broken = COMPONENT_DOCS.flatMap((doc) => doc.files)
    .map((file) => file.path)
    .filter((path) => REEXPORT.test(readFileSync(path, "utf8")));
  expect(broken).toEqual([]);
});
