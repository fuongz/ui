import { Link } from "@tanstack/react-router";
import { PageTitle } from "#/components/site/page";
import { t } from "#/content/en";

export function NotFound() {
  return (
    <>
      <title>{t.notFound.title}</title>
      <meta name="description" content={t.notFound.description} />
      <PageTitle title={t.notFound.heading}>{t.notFound.body}</PageTitle>
      <Link to="/" className="text-sm underline underline-offset-4">
        {t.notFound.back}
      </Link>
    </>
  );
}
