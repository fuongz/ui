import { Spinner } from "#/registry/ui/spinner";

const VARIANTS = ["default", "snake", "split", "wave"] as const;

export default function SpinnerDemo() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
        {VARIANTS.map((variant) => (
          <Spinner
            key={variant}
            variant={variant}
            className="size-10"
            role="img"
            aria-label={`${variant} spinner`}
          />
        ))}
      </div>
      <p className="flex items-center gap-2">
        <Spinner aria-hidden="true" />
        Syncing files
      </p>
    </>
  );
}
