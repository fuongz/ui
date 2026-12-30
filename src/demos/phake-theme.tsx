const MAIN = [
  "background",
  "foreground",
  "primary",
  "secondary",
  "muted",
  "accent",
  "destructive",
  "ring",
];

// The main colors, in the mode the page is in.
export default function ThemeSwatches() {
  return (
    <ul className="grid w-full max-w-lg grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4">
      {MAIN.map((token) => (
        <li key={token} className="min-w-0 space-y-1.5 text-center">
          <span
            aria-hidden="true"
            className="block h-12 rounded-md border border-muted-foreground/50"
            style={{ background: `var(--${token})` }}
          />
          <span className="block wrap-anywhere">{token}</span>
        </li>
      ))}
    </ul>
  );
}
