import pages from "virtual:highlighted";
import keyGlyphs from "@fontsource-variable/inter/files/inter-extra-wght-normal.woff2?url";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { CommandBlock } from "#/components/site/command-block";
import { useCopyForAI } from "#/components/site/copy-for-ai";
import { CreditLine } from "#/components/site/credit-line";
import { FixList } from "#/components/site/fix-list";
import { InstallTabs } from "#/components/site/install-tabs";
import { ItemNav } from "#/components/site/item-nav";
import { ItemSection } from "#/components/site/item-section";
import { ManualSteps } from "#/components/site/manual-steps";
import { ItemName, PageTitle } from "#/components/site/page";
import { Preview } from "#/components/site/preview";
import { PropList } from "#/components/site/prop-list";
import { Toc } from "#/components/site/toc";
import { TokenList } from "#/components/site/token-list";
import { UsageList } from "#/components/site/usage-list";
import { t } from "#/content/en";
import { shownCredits } from "#/lib/credits";
import { demoProps, getDemo } from "#/lib/demos";
import { joinMarkdown } from "#/lib/markdown";
import { getItem } from "#/lib/registry";

// The demos with key symbols in them. Kept here: `head` is not split off the
// main bundle, so what it imports lands on every page.
const DRAWS_KEYS = ["button", "command-palette", "kbd", "live-keys"];
DRAWS_KEYS.push("input-group");

// The tooltip demo shows ⌘ too.
DRAWS_KEYS.push("tooltip");
DRAWS_KEYS.push("sidebar");

export const Route = createFileRoute("/items/$name")({
  loader: async ({ params }) => {
    const load = getItem(params.name) && pages.items[params.name];
    if (!load) throw notFound();
    return (await load()).default;
  },
  head: ({ params }) => {
    const item = getItem(params.name);
    return {
      meta: item
        ? [
            { title: `${item.title ?? item.name} · ${t.item.titleSuffix}` },
            { name: "description", content: item.description },
          ]
        : [],
      // "⌘" and its like are in a second font file. The preview draws them
      // above the fold, so it has to be in hand or a line rewraps.
      links: DRAWS_KEYS.includes(params.name)
        ? [
            {
              rel: "preload",
              as: "font",
              type: "font/woff2",
              crossOrigin: "anonymous" as const,
              href: keyGlyphs,
            },
          ]
        : [],
    };
  },
  // Each item starts fresh: no Copy or demo state carries over from the last.
  remountDeps: ({ params }) => params,
  component: ItemPage,
});

function ItemPage() {
  const { name } = Route.useParams();
  const item = getItem(name);
  const blocks = Route.useLoaderData();
  const ai = useCopyForAI(joinMarkdown(blocks.markdown, blocks));
  if (!item) return null;
  const Demo = getDemo(name);
  const credits = shownCredits(item);

  // The headings and the contents list both come from this.
  const sections = [
    Demo &&
      blocks.demo && {
        id: "preview",
        title: t.item.preview,
        content: <Demo {...demoProps[name]} />,
        code: blocks.demo,
      },
    {
      id: "install",
      title: t.item.install,
      content: (
        <>
          <InstallTabs
            cli={
              <CommandBlock commands={blocks.install} what={t.copy.command} />
            }
            manual={<ManualSteps blocks={blocks} />}
          />
          <p className="text-sm">
            <a
              href={`/r/${name}.json`}
              className="relative underline underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3"
            >
              {t.item.payload}
            </a>
          </p>
        </>
      ),
    },
    item.cssVars && {
      id: "tokens",
      title: t.item.tokens,
      content: <TokenList vars={item.cssVars} />,
    },
    blocks.usage.length > 0 && {
      id: "usage",
      title: t.item.usage,
      content: <UsageList blocks={blocks.usage} />,
    },
    blocks.props.length > 0 && {
      id: "props",
      title: t.item.props,
      content: <PropList docs={blocks.props} />,
    },
    blocks.fixes.length > 0 && {
      id: "troubleshooting",
      title: t.item.troubleshooting,
      content: <FixList fixes={blocks.fixes} />,
    },
    credits.length > 0 && {
      id: "inspired",
      title: t.item.credit.title,
      content: <CreditLine credits={credits} />,
    },
  ].filter((section) => !!section);

  return (
    // The contents list stands beside this box.
    <div data-page-body="" className="relative">
      <Toc sections={sections} />
      <PageTitle title={<ItemName name={name} />} action={ai.button}>
        {item.description}
      </PageTitle>
      {ai.fallback}
      {sections.map((section) =>
        section.code ? (
          <Preview
            key={section.id}
            id={section.id}
            title={section.title}
            name={name}
            code={section.code}
            pausable={name === "spinner"}
          >
            {section.content}
          </Preview>
        ) : (
          <ItemSection key={section.id} id={section.id} title={section.title}>
            {section.content}
          </ItemSection>
        ),
      )}
      <div className="pt-10">
        <ItemNav name={name} />
      </div>
    </div>
  );
}
