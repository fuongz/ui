import stars from "virtual:github-stars";
import { Link } from "@tanstack/react-router";
import { tall, Wedge, Wordmark } from "#/components/site/chrome";
import { GitHubLink } from "#/components/site/github-link";
import { SiteSearch } from "#/components/site/search";
import { t } from "#/content/en";
import { setMode, useMode } from "#/lib/theme";
import { ThemeToggle } from "#/registry/ui/theme-toggle";

const textLink = `px-2 py-1 text-sm underline-offset-8 aria-[current=page]:underline @max-[24rem]:px-1 ${tall}`;

export function Header() {
  const mode = useMode();

  return (
    <header>
      <Wedge />
      <div className="@container mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-1 gap-y-3 px-[min(1rem,5vw)] py-3">
        <Link
          to="/"
          className={`font-mono text-base @max-[19rem]:text-sm ${tall}`}
        >
          <Wordmark />
        </Link>
        <nav
          aria-label={t.nav.label}
          className="ms-auto flex flex-wrap items-center gap-2 @max-[24rem]:gap-x-1"
        >
          {/* Before Installation, so the word does not sit by the theme switch
              and read as its label. On a phone too narrow for one row it is left
              to the search. */}
          <Link
            to="/items/$name"
            params={{ name: "phake-theme" }}
            aria-label={t.nav.themeName}
            className={`${textLink} @max-[22rem]:hidden`}
          >
            {t.nav.theme}
          </Link>
          <Link to="/installation" className={textLink}>
            {t.nav.installation}
          </Link>
          <SiteSearch />
          <ThemeToggle
            value={mode}
            onValueChange={setMode}
            getLabel={t.themeToggle.label}
            variant="ghost"
            // 36px to look at, 44px to hit.
            className="relative after:absolute after:-inset-[5px]"
          />
          {/* With a long row, the count gives its room to the links: a box this
              narrow makes the link draw only its mark. The margin keeps 44px
              from the theme switch's middle to its own. */}
          <div className="@max-[30rem]:@container @max-[30rem]:w-9 @max-[24rem]:ms-1">
            <GitHubLink stars={stars} />
          </div>
        </nav>
      </div>
    </header>
  );
}
