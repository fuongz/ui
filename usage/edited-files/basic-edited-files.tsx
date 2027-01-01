import { type EditedFile, EditedFiles } from "@/components/ui/edited-files";

const files: EditedFile[] = [
  { path: "src/button.tsx", op: "modified", added: 3, removed: 2 },
  { path: "src/theme.ts", op: "added", added: 12, removed: 0 },
];

// Your own API: return one file's unified patch.
async function loadDiff({ path }: EditedFile) {
  const response = await fetch(`/api/diff?path=${encodeURIComponent(path)}`);
  if (!response.ok) throw new Error(response.statusText);
  return {
    patch: await response.text(),
    numbered: true,
    partial: false,
    cut: false,
  };
}

export function Changes() {
  return <EditedFiles files={files} loadDiff={loadDiff} className="max-w-lg" />;
}
