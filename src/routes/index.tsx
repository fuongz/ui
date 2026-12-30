import { createFileRoute } from "@tanstack/react-router";
import { ComponentGrid } from "#/components/site/component-grid";
import { PageTitle } from "#/components/site/page";
import { t } from "#/content/en";
import { components } from "#/lib/registry";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: t.home.title },
      { name: "description", content: t.home.description },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <>
      <PageTitle title={t.home.components}>{t.home.intro}</PageTitle>
      <div className="pb-8">
        <ComponentGrid items={components} />
      </div>
    </>
  );
}
