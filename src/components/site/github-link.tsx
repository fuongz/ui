import type { BaseUIEvent } from "@base-ui/react/types";
import StarIcon from "@hugeicons/core-free-icons/StarIcon";
import type { KeyboardEvent } from "react";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import { REPOSITORY_URL } from "#/lib/github";
import { Button } from "#/registry/ui/button";

const format = new Intl.NumberFormat("en-US");

// Where the header has no room, only the logo stays, 36px to look at and 44px
// to hit. The width is the header row's, in rem, so larger text counts too.
const PLAIN = {
  box: "@max-[20rem]:size-9 @max-[20rem]:after:-inset-[5px]",
  text: "@max-[20rem]:hidden",
};
const COUNTED = {
  box: "@max-[24rem]:size-9 @max-[24rem]:after:-inset-[5px]",
  text: "@max-[24rem]:hidden",
};

// GitHub's own mark, from Octicons (MIT): Hugeicons only has it outlined.
function GitHubMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      data-icon="inline-start"
      className="size-4"
    >
      <path d="M10.226 17.284c-2.965-.36-5.054-2.493-5.054-5.256 0-1.123.404-2.336 1.078-3.144-.292-.741-.247-2.314.09-2.965.898-.112 2.111.36 2.83 1.01.853-.269 1.752-.404 2.853-.404 1.1 0 1.999.135 2.807.382.696-.629 1.932-1.1 2.83-.988.315.606.36 2.179.067 2.942.72.854 1.101 2 1.101 3.167 0 2.763-2.089 4.852-5.098 5.234.763.494 1.28 1.572 1.28 2.807v2.336c0 .674.561 1.056 1.235.786 4.066-1.55 7.255-5.615 7.255-10.646C23.5 6.188 18.334 1 11.978 1 5.62 1 .5 6.188.5 12.545c0 4.986 3.167 9.12 7.435 10.669.606.225 1.19-.18 1.19-.786V20.63a2.9 2.9 0 0 1-1.078.224c-1.483 0-2.359-.808-2.987-2.313-.247-.607-.517-.966-1.034-1.033-.27-.023-.359-.135-.359-.27 0-.27.45-.471.898-.471.652 0 1.213.404 1.797 1.235.45.651.921.943 1.483.943.561 0 .92-.202 1.437-.719.382-.381.674-.718.944-.943" />
    </svg>
  );
}

// Base UI gives a non-native button a button's keys: Space would follow the link.
const asLink = (event: KeyboardEvent) =>
  (event as BaseUIEvent<KeyboardEvent>).preventBaseUIHandler();

export function GitHubLink({ stars }: { stars: number | null }) {
  const count = stars ? format.format(stars) : undefined;
  const { box, text } = count ? COUNTED : PLAIN;

  return (
    <Button
      variant="outline"
      size="sm"
      nativeButton={false}
      className={`relative after:absolute after:-inset-x-px after:-inset-y-[7px] ${box}`}
      aria-label={
        stars && count ? t.github.starred(stars, count) : t.github.name
      }
      render={
        // What is set here wins over Base UI: a link keeps a link's role.
        // biome-ignore lint/a11y/useValidAriaRole: removes role="button"
        <a
          href={REPOSITORY_URL}
          role={undefined}
          tabIndex={undefined}
          onKeyDown={asLink}
          onKeyUp={asLink}
        />
      }
    >
      <GitHubMark />
      <span className={text}>{t.github.name}</span>
      <span aria-hidden="true" className={`mx-1 h-4 w-px bg-border ${text}`} />
      {count && (
        <span className={`text-xs text-muted-foreground tabular-nums ${text}`}>
          {count}
        </span>
      )}
      <Icon
        data-icon="inline-end"
        icon={StarIcon}
        className={`size-3.5 text-muted-foreground ${text}`}
      />
    </Button>
  );
}
