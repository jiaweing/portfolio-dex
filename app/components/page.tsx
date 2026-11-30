import Link from "next/link";
import { CodeBlock } from "@/components/component-docs/code-block";
import { CommandBlock } from "@/components/component-docs/command-block";
import {
  COMPONENT_DOCS,
  GROUPS,
  REGISTRY_NAMESPACE,
  REGISTRY_URL,
} from "@/lib/component-docs";
import {
  addCommand,
  PACKAGE_MANAGERS,
  type PackageManager,
} from "@/lib/component-docs/commands";
import { componentDocsMetadata } from "@/lib/component-docs/metadata";
import { highlightSnippet } from "@/lib/shiki";

const DESCRIPTION =
  "Components from this site, published as a shadcn registry. Install them with the shadcn CLI and make them yours.";

export const metadata = componentDocsMetadata({
  title: "Components",
  description: DESCRIPTION,
  url: "/components",
});

const REGISTRIES_JSON = `{
  "registries": {
    "${REGISTRY_NAMESPACE}": "${REGISTRY_URL}/{name}.json"
  }
}`;

function commandsFor(target: string) {
  return Object.fromEntries(
    PACKAGE_MANAGERS.map((pm) => [pm, addCommand(pm, target)])
  ) as Record<PackageManager, string>;
}

export default async function ComponentsPage() {
  const registriesHtml = await highlightSnippet(REGISTRIES_JSON, "json");

  return (
    <article className="space-y-10 pb-10">
      <header className="space-y-3">
        <h1 className="font-semibold text-3xl tracking-tight">Components</h1>
        <p className="max-w-prose text-muted-foreground">{DESCRIPTION}</p>
        <p className="max-w-prose text-muted-foreground text-sm">
          Every component is free and open source under the{" "}
          <a
            className="text-foreground underline underline-offset-4"
            href="https://github.com/jiaweing/portfolio-dex/blob/master/LICENSE"
            rel="noopener noreferrer"
            target="_blank"
          >
            MIT license
          </a>
          . The code lands in your project, so change anything you like.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="font-semibold text-xl tracking-tight">Installation</h2>
        <p className="max-w-prose text-muted-foreground text-sm">
          You need a project set up for shadcn (run{" "}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
            shadcn init
          </code>{" "}
          first). Then add any component by its URL.
        </p>
        <CommandBlock
          commands={commandsFor(`${REGISTRY_URL}/print-button.json`)}
        />

        <h3 className="pt-4 font-medium">Use the namespace</h3>
        <p className="max-w-prose text-muted-foreground text-sm">
          Add the registry to your components.json once, then install by name.
        </p>
        <CodeBlock
          code={REGISTRIES_JSON}
          html={registriesHtml}
          title="components.json"
        />
        <CommandBlock
          commands={commandsFor(`${REGISTRY_NAMESPACE}/print-button`)}
        />
      </section>

      {GROUPS.map((group) => (
        <section className="space-y-4" key={group}>
          <h2 className="font-semibold text-xl tracking-tight">{group}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {COMPONENT_DOCS.filter((doc) => doc.group === group).map((doc) => (
              <Link
                className="group rounded-2xl border bg-muted/20 p-4 transition-colors hover:bg-muted/50"
                href={`/components/${doc.name}`}
                key={doc.name}
              >
                <p className="font-medium">{doc.title}</p>
                <p className="mt-1 text-muted-foreground text-sm leading-relaxed">
                  {doc.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </article>
  );
}
