// Served by scripts/highlight.ts.
declare module "virtual:highlighted" {
  type Page<T> = () => Promise<{ default: T }>;
  const pages: {
    installation: Page<import("#/lib/highlighted").InstallationBlocks>;
    items: Record<string, Page<import("#/lib/highlighted").ItemBlocks>>;
  };
  export default pages;
}

// Served by scripts/github-stars.ts.
declare module "virtual:github-stars" {
  const stars: number | null;
  export default stars;
}
