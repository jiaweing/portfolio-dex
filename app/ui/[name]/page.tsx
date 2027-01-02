import { readFile } from "node:fs/promises";
import path from "node:path";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/components/component-docs/code-block";
import { CommandBlock } from "@/components/component-docs/command-block";
import { ComponentPreview } from "@/components/component-docs/component-preview";
import { InstallTabs } from "@/components/component-docs/install-tabs";
import {
  COMPONENT_DOCS,
  cssToText,
  getComponentDoc,
  installedPath,
  REGISTRY_NAMESPACE,
  REGISTRY_URL,
  toInstalledSource,
} from "@/lib/component-docs";
import {
  addCommand,
  addRegistryCommand,
  everyManager,
  installDepsCommand,
} from "@/lib/component-docs/commands";
import { componentDocsMetadata } from "@/lib/component-docs/metadata";
import type { ComponentDoc } from "@/lib/component-docs/types";
import type { RouteProps } from "@/lib/route-props";
import { highlightSnippet } from "@/lib/shiki";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPONENT_DOCS.map((doc) => ({ name: doc.name }));
}

// The doc named by the route's `name` param
async function docOf({ params }: RouteProps<"name">) {
  const { name } = await params;
  return getComponentDoc(name);
}

export async function generateMetadata(props: RouteProps<"name">) {
  const doc = await docOf(props);
  if (!doc) {
    return {};
  }
  return componentDocsMetadata({
    title: `${doc.title} component`,
    description: doc.description,
    url: `/ui/${doc.name}`,
  });
}

function readSource(file: string) {
  return readFile(path.join(process.cwd(), file), "utf-8").then((text) =>
    toInstalledSource(text.replace(/\r\n/g, "\n")).trimEnd()
  );
}

function Step({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <li className="relative space-y-3 border-l pb-2 pl-6">
      <span className="absolute top-0 -left-3 flex size-6 items-center justify-center rounded-full bg-muted font-medium text-xs tabular-nums">
        {n}
      </span>
      <p className="font-medium text-sm leading-6">{title}</p>
      {children}
    </li>
  );
}

/** More files than this and the manual steps point at the registry JSON
    instead of printing every file on the page */
const INLINE_FILES = 12;

async function ManualSteps({ doc, url }: { doc: ComponentDoc; url: string }) {
  const inline = doc.files.length <= INLINE_FILES;
  const files = await Promise.all(
    (inline ? doc.files : []).map(async (file) => {
      const code = await readSource(file.path);
      return {
        target: installedPath(file),
        code,
        html: await highlightSnippet(
          code,
          file.path.endsWith(".tsx") ? "tsx" : "ts"
        ),
      };
    })
  );
  const steps: { title: string; body?: React.ReactNode }[] = [];
  if (doc.dependencies.length > 0) {
    steps.push({
      title: "Install the dependencies",
      body: (
        <CommandBlock
          commands={everyManager((pm) =>
            installDepsCommand(pm, doc.dependencies)
          )}
        />
      ),
    });
  }
  if (doc.registryDependencies.length > 0) {
    steps.push({
      title: "Add the shadcn components it builds on",
      body: (
        <CommandBlock
          commands={everyManager((pm) =>
            addCommand(pm, doc.registryDependencies.join(" "))
          )}
        />
      ),
    });
  }
  if (doc.css) {
    const css = cssToText(doc.css);
    steps.push({
      title: "Add the CSS to your global stylesheet",
      body: (
        <CodeBlock
          code={css}
          html={await highlightSnippet(css, "css")}
          maxHeight={420}
          title="app/globals.css"
        />
      ),
    });
  }
  if (!inline) {
    steps.push({
      title: "Copy the source into your project",
      body: (
        <p className="text-muted-foreground text-sm">
          It is {doc.files.length} files in folders of their own, so they are
          not printed here. Each one is in{" "}
          <a
            className="text-foreground underline underline-offset-4"
            href={url}
          >
            {doc.name}.json
          </a>
          , with its content and the path it goes to under{" "}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
            target
          </code>
          , where{" "}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
            @components
          </code>{" "}
          is your components folder. Keep the folders as they are: the files
          import each other by relative paths.
        </p>
      ),
    });
  }
  if (files.length > 0) {
    steps.push({
      title: "Copy the source into your project",
      body: files.map((file) => (
        <CodeBlock
          code={file.code}
          html={file.html}
          key={file.target}
          maxHeight={420}
          title={file.target}
        />
      )),
    });
    steps.push({ title: "Update the import paths to match your project" });
  }

  return (
    <ol className="ml-3 space-y-4">
      {steps.map((step, i) => (
        <Step key={step.title} n={i + 1} title={step.title}>
          {step.body}
        </Step>
      ))}
    </ol>
  );
}

function PropsTables({ doc }: { doc: ComponentDoc }) {
  return (
    <div className="space-y-6">
      {doc.props.map((table) => (
        <div className="space-y-2" key={table.of}>
          <p className="font-medium text-sm">{table.of}</p>
          <div className="overflow-x-auto rounded-2xl bg-muted/40">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-muted/70 text-muted-foreground text-xs">
                <tr>
                  <th className="px-4 py-2 font-medium">Prop</th>
                  <th className="px-4 py-2 font-medium">Type</th>
                  <th className="px-4 py-2 font-medium">Default</th>
                  <th className="px-4 py-2 font-medium">Description</th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => (
                  <tr className="align-top even:bg-muted/40" key={row.name}>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs">
                      {row.name}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-muted-foreground text-xs">
                      {row.type}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-muted-foreground text-xs">
                      {row.default ?? "-"}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {row.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function ComponentDocPage(props: RouteProps<"name">) {
  const doc = await docOf(props);
  if (!doc) {
    notFound();
  }

  const index = COMPONENT_DOCS.findIndex((d) => d.name === doc.name);
  const prev = COMPONENT_DOCS[index - 1];
  const next = COMPONENT_DOCS[index + 1];

  const demoCode = await readSource(
    `components/component-docs/demos/${doc.name}-demo.tsx`
  );
  const [demoHtml, importsHtml, usageHtml] = await Promise.all([
    highlightSnippet(demoCode, "tsx"),
    highlightSnippet(doc.usage.imports, "tsx"),
    highlightSnippet(doc.usage.code, doc.usage.lang ?? "tsx"),
  ]);

  const url = `${REGISTRY_URL}/${doc.name}.json`;

  return (
    <article className="space-y-10 pb-10">
      <header className="space-y-3">
        <p className="text-muted-foreground text-sm">
          <Link className="hover:text-foreground" href="/ui">
            UI
          </Link>{" "}
          / {doc.group}
        </p>
        <h1 className="font-semibold text-3xl tracking-tight">{doc.title}</h1>
        <p className="max-w-prose text-muted-foreground">{doc.description}</p>
      </header>

      <ComponentPreview
        bleed={doc.preview === "bleed"}
        code={
          <CodeBlock
            code={demoCode}
            html={demoHtml}
            maxHeight={520}
            title={`${doc.name}-demo.tsx`}
          />
        }
        name={doc.name}
      />

      <section className="space-y-4">
        <h2 className="font-semibold text-xl tracking-tight">Installation</h2>
        <InstallTabs
          cli={
            <div className="space-y-3">
              <CommandBlock
                commands={everyManager((pm) =>
                  addCommand(pm, `${REGISTRY_NAMESPACE}/${doc.name}`)
                )}
              />
              <p className="pt-2 text-muted-foreground text-sm">
                First time using {REGISTRY_NAMESPACE}? Run this once before it,
                in a project{" "}
                <Link
                  className="text-foreground underline underline-offset-4"
                  href="/ui"
                >
                  set up for shadcn
                </Link>
                .
              </p>
              <CommandBlock
                commands={everyManager((pm) =>
                  addRegistryCommand(pm, REGISTRY_NAMESPACE, REGISTRY_URL)
                )}
              />
              <p className="pt-2 text-muted-foreground text-sm">
                Or skip that and install by URL.
              </p>
              <CommandBlock
                commands={everyManager((pm) => addCommand(pm, url))}
              />
            </div>
          }
          manual={<ManualSteps doc={doc} url={url} />}
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-semibold text-xl tracking-tight">Usage</h2>
        <CodeBlock code={doc.usage.imports} html={importsHtml} title="tsx" />
        <CodeBlock
          code={doc.usage.code}
          html={usageHtml}
          title={doc.usage.lang ?? "tsx"}
        />
        {doc.notes?.length ? (
          <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground text-sm">
            {doc.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="space-y-4">
        <h2 className="font-semibold text-xl tracking-tight">Props</h2>
        <PropsTables doc={doc} />
      </section>

      <p className="text-muted-foreground text-sm">
        MIT licensed. Copy it, change it, ship it.
      </p>

      <nav
        aria-label="More components"
        className="flex items-center justify-between gap-3 pt-2"
      >
        {prev ? (
          <Link
            className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm transition-colors hover:bg-muted/60"
            href={`/ui/${prev.name}`}
          >
            <ArrowLeft className="size-3.5" />
            {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm transition-colors hover:bg-muted/60"
            href={`/ui/${next.name}`}
          >
            {next.title}
            <ArrowRight className="size-3.5" />
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
