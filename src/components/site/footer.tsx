import FavouriteIcon from "@hugeicons/core-free-icons/FavouriteIcon";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { useEffect, useRef, useState } from "react";
import { tall, Wedge, Wordmark } from "#/components/site/chrome";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import { REPOSITORY_URL } from "#/lib/github";

const AUTHOR_URL = "https://phuongphung.com";

const navLink = `px-2 py-1 text-muted-foreground hover:text-foreground ${tall}`;

// Beats three times as it comes into view, and on while the line is hovered.
// Endless, it would need a way to stop it (WCAG 2.2.2).
function Heart() {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setSeen(!!entry?.isIntersecting),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={ref}>
      {/* As tall as a capital, and level with one. */}
      <Icon
        icon={FavouriteIcon}
        fill="currentColor"
        strokeWidth={0}
        className={cn(
          "inline size-[1em] align-[-0.135em] text-red-500",
          seen &&
            "motion-safe:animate-[heartbeat_1.2s_ease-in-out_3] group-hover:[animation-iteration-count:infinite]",
        )}
      />
    </span>
  );
}

// The header turned round: the same row, all in one size, then the wedge.
// Wrapped lines stand 44px apart, so no two hit areas overlap.
export function Footer() {
  return (
    <footer className="mt-auto pt-8">
      <div className="mx-auto max-w-3xl px-[min(1rem,5vw)]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-6 border-t py-5 text-sm">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-6">
            <Link to="/" className={`font-mono ${tall}`}>
              <Wordmark />
            </Link>
            {/* Gone where the line below it wraps, or it would end the first. */}
            <span
              aria-hidden="true"
              className="text-muted-foreground max-[22rem]:hidden"
            >
              ·
            </span>
            {/* Two halves that never break inside, so no word is left alone. */}
            <p className="group text-muted-foreground">
              <span className="whitespace-nowrap">
                {t.footer.madeWith} <Heart />
                <span className="sr-only">{t.footer.love}</span>
              </span>{" "}
              <span className="whitespace-nowrap">
                {t.footer.by}{" "}
                <a
                  href={AUTHOR_URL}
                  className={`inline-block text-foreground underline decoration-foreground/40 underline-offset-3 hover:decoration-foreground ${tall}`}
                >
                  {t.footer.author}
                </a>
              </span>
            </p>
          </div>
          {/* The links' own padding hangs out, so their words meet the edges. */}
          <nav
            aria-label={t.footer.label}
            className="-mx-2 flex flex-wrap items-center gap-y-4"
          >
            <Link to="/installation" className={navLink}>
              {t.nav.installation}
            </Link>
            <a href={REPOSITORY_URL} className={navLink}>
              {t.github.name}
            </a>
            <a href={`${REPOSITORY_URL}/blob/main/LICENSE`} className={navLink}>
              {t.footer.license}
            </a>
          </nav>
        </div>
      </div>
      <Wedge closing />
    </footer>
  );
}
