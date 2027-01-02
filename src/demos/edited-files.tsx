import AlertCircleIcon from "@hugeicons/core-free-icons/AlertCircleIcon";
import Copy01Icon from "@hugeicons/core-free-icons/Copy01Icon";
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { Button } from "#/registry/ui/button";
import {
  type EditedFile,
  type EditedFileDiff,
  EditedFiles,
} from "#/registry/ui/edited-files";

type DemoFile = EditedFile & {
  diff?: Partial<EditedFileDiff>;
  failsOnce?: boolean;
};

const PATCH = `--- a/button.tsx
+++ b/button.tsx
@@ -1,5 +1,6 @@
 export function Button({ label }: { label: string }) {
-  const size = 32;
+  // Easier to hit.
+  const size = 40;

   return <button style={{ height: size }}>{label}</button>;
 }
`;

// `diff` is what this demo answers with.
const FILES: DemoFile[] = [
  {
    path: "src/components/button.tsx",
    op: "modified",
    added: 2,
    removed: 1,
    diff: {},
  },
  {
    path: "src/lib/format.ts",
    op: "added",
    added: 2,
    removed: 0,
    busy: true,
    diff: {
      patch: `--- /dev/null
+++ b/format.ts
@@ -0,0 +1,2 @@
+export const format = (value: number) =>
+  value.toLocaleString("en");
`,
    },
  },
  {
    path: "src/new-name.ts",
    previousPath: "src/old-name.ts",
    op: "renamed",
    added: 0,
    removed: 0,
    diff: { patch: "" },
  },
  {
    path: "src/lib/theme.ts",
    previousPath: "src/theme.ts",
    op: "renamed",
    added: 0,
    removed: 0,
    diff: { patch: "" },
  },
  {
    path: "~/notes/todo.md",
    op: "deleted",
    added: null,
    removed: null,
    diff: { patch: "", partial: true },
  },
  {
    path: "src/features/settings/account/preferences/notifications/email-digest-frequency-options-for-every-team.config.ts",
    op: "modified",
    added: 214,
    removed: 96,
    diff: { cut: true },
  },
  {
    path: "src/index.ts",
    op: "modified",
    added: 0,
    removed: 0,
    diff: { patch: "" },
  },
  {
    path: "README.md",
    op: "modified",
    added: 2,
    removed: 1,
    diff: { numbered: false, partial: true },
  },
];

// The first read of this one fails, to show Try again.
const BROKEN: DemoFile[] = [
  {
    path: "package.json",
    op: "modified",
    added: 1,
    removed: 1,
    failsOnce: true,
    diff: {
      patch: `--- a/package.json
+++ b/package.json
@@ -1,4 +1,4 @@
 {
   "name": "app",
-  "version": "1.0.0",
+  "version": "1.1.0",
   "type": "module",
`,
    },
  },
];

const failed = new Set<string>();

async function loadDiff({ path, diff, failsOnce }: DemoFile) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (failsOnce && !failed.has(path)) {
    failed.add(path);
    throw new Error("No diff");
  }
  return {
    patch: PATCH,
    numbered: true,
    partial: false,
    cut: false,
    ...diff,
  };
}

const STATES = ["action", "done", "failed"] as const;

const ICONS = { action: Copy01Icon, done: Tick02Icon, failed: AlertCircleIcon };

function CopyPatch({ patch, name }: { patch: string; name: string }) {
  const [state, setState] = useState<(typeof STATES)[number]>("action");

  useEffect(() => {
    if (state !== "done") return;
    const timer = setTimeout(() => setState("action"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    // Cleared first, so a second failure is announced again.
    setState("action");
    try {
      await navigator.clipboard.writeText(patch);
      setState("done");
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <Button
        variant="outline"
        size="icon-xs"
        aria-label={`Copy patch of ${name}`}
        className="relative after:absolute after:-inset-[7px]"
        onClick={copy}
      >
        {/* All three stay mounted, so the icon cross-fades. */}
        <span className="grid">
          {STATES.map((s) => (
            <HugeiconsIcon
              key={s}
              icon={ICONS[s]}
              strokeWidth={2}
              aria-hidden="true"
              className={`${s === "failed" ? "text-destructive " : ""}col-start-1 row-start-1 transition-[opacity,scale,filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${s === state ? "" : "scale-50 opacity-0 blur-xs"}`}
            />
          ))}
        </span>
      </Button>
      <span aria-live="polite" className="sr-only">
        {state === "done" && "Copied"}
        {state === "failed" && "Couldn’t copy. Try again."}
      </span>
    </>
  );
}

const copyPatch = ({ path }: DemoFile, { patch }: EditedFileDiff) =>
  patch && (
    <CopyPatch patch={patch} name={path.slice(path.lastIndexOf("/") + 1)} />
  );

export default function EditedFilesDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      {[FILES, BROKEN].map((files) => (
        <EditedFiles
          key={files[0]?.path}
          files={files}
          loadDiff={loadDiff}
          renderActions={copyPatch}
        />
      ))}
    </div>
  );
}
