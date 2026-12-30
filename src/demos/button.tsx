"use client";

import Add01Icon from "@hugeicons/core-free-icons/Add01Icon";
import RefreshIcon from "@hugeicons/core-free-icons/RefreshIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "#/registry/ui/button";

const VARIANTS = [
  ["default", "Default"],
  ["secondary", "Secondary"],
  ["destructive", "Destructive"],
  ["outline", "Outline"],
  ["ghost", "Ghost"],
  ["link", "Link"],
] as const;

export default function ButtonDemo() {
  return (
    <>
      {/* Each variant under its own name. */}
      <Row>
        {VARIANTS.map(([variant, name]) => (
          <Button key={variant} variant={variant}>
            {variant === "default" && (
              <HugeiconsIcon
                icon={Add01Icon}
                strokeWidth={2}
                aria-hidden="true"
                data-icon="inline-start"
              />
            )}
            {name}
          </Button>
        ))}
      </Row>
      <Row>
        <Button kbd={["⌘", "S"]}>Save</Button>
        <Processing>Reject</Processing>
        <Button variant="destructive" kbd="⌫">
          Delete
        </Button>
        <Button variant="outline" disabled>
          Cancel
        </Button>
      </Row>
      {/* Stood on one line, so the sizes compare. */}
      <Row className="items-end">
        <Button variant="secondary" size="xs">
          Extra small
        </Button>
        <Button variant="secondary" size="sm">
          Small
        </Button>
        <Button variant="secondary">Medium</Button>
        <Button variant="secondary" size="lg">
          Large
        </Button>
        <Button variant="secondary" size="icon" aria-label="Refresh">
          <HugeiconsIcon
            icon={RefreshIcon}
            strokeWidth={2}
            aria-hidden="true"
          />
        </Button>
      </Row>
    </>
  );
}

// Processing for two seconds after a press.
function Processing({ children }: { children: ReactNode }) {
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!processing) return;
    const timer = setTimeout(() => setProcessing(false), 2000);
    return () => clearTimeout(timer);
  }, [processing]);

  return (
    <>
      <Button
        variant="secondary"
        processing={processing}
        onClick={() => setProcessing(true)}
      >
        {children}
      </Button>
      <span role="status" className="sr-only">
        {processing && "Working…"}
      </span>
    </>
  );
}

function Row({
  className = "items-center",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-wrap justify-center gap-3 ${className}`}>
      {children}
    </div>
  );
}
