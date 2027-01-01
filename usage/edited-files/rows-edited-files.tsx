import { Accordion } from "@/components/ui/accordion";
import {
  type EditedFile,
  EditedFilesItem,
  type LoadDiff,
} from "@/components/ui/edited-files";

export function FileList({
  files,
  loadDiff,
}: {
  files: EditedFile[];
  loadDiff: LoadDiff;
}) {
  return (
    <Accordion multiple className="max-w-lg">
      <ul>
        {files.map((file) => (
          <EditedFilesItem key={file.path} file={file} loadDiff={loadDiff} />
        ))}
      </ul>
    </Accordion>
  );
}
