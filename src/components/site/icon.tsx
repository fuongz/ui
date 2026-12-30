import { HugeiconsIcon, type HugeiconsIconProps } from "@hugeicons/react";

// One stroke everywhere. No size: the button sizes its svg, and the stroke
// scales with it, so it stays in proportion to the label.
export function Icon(props: HugeiconsIconProps) {
  return <HugeiconsIcon aria-hidden="true" strokeWidth={2} {...props} />;
}
