import pages from "virtual:highlighted";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CodeBlock } from "#/components/site/code-block";
import { CommandBlock } from "#/components/site/command-block";
import { ItemSection } from "#/components/site/item-section";
import { PageTitle } from "#/components/site/page";
import { Toc } from "#/components/site/toc";
import { t } from "#/content/en";

export const Route = createFileRoute("/installation")({
  loader: async () => (await pages.installation()).default,
  head: () => ({
    meta: [
      { title: t.installation.title },
      { name: "description", content: t.installation.description },
    ],
  }),
  component: Installation,
});

function Installation() {
  const blocks = Route.useLoaderData();

  // The headings and the contents list both come from this.
  const sections = [
    {
      id: "add",
      title: t.installation.add,
      content: (
        <>
          <p className="text-sm">{t.installation.addHint}</p>
          <CommandBlock commands={blocks.add} what={t.copy.command} />
          <p className="text-sm">
            <Link
              to="/items/$name"
              params={{ name: "phake-theme" }}
              // 44px tall to hit.
              className="relative underline underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3"
            >
              {t.installation.themeLink}
            </Link>
          </p>
        </>
      ),
    },
    {
      id: "names",
      title: t.installation.names,
      content: (
        <>
          <p className="text-sm text-pretty">{t.installation.namesHint}</p>
          <CodeBlock block={blocks.config} />
          <CommandBlock commands={blocks.addByName} what={t.copy.command} />
        </>
      ),
    },
  ];

  return (
    // The contents list stands beside this box.
    <div className="relative pb-10">
      <Toc sections={sections} />
      <PageTitle title={t.installation.heading}>
        {t.installation.description}
      </PageTitle>
      {/* The title has its own space below; a jump to the first section keeps
          as much above it as the others have. */}
      <div className="*:first:scroll-mt-10 *:first:pt-0">
        {sections.map(({ id, title, content }) => (
          <ItemSection key={id} id={id} title={title}>
            {content}
          </ItemSection>
        ))}
      </div>
    </div>
  );
}
