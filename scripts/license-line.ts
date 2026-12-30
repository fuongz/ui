// `// Copyright (c) <year> <name>, <licence>: <https link>`, after the last
// import and one blank line (Biome puts it there). The shadcn CLI drops
// comments above the first statement. A file with several sources has one such
// line for each, with nothing between them.
const LICENSE_LINE =
  /^ Copyright \(c\) \d{4} [^,:]+, (MIT|Apache-2\.0|BSD-[23]-Clause|ISC): https:\/\/\S+$/;

export function isLicenseLine(
  comment: { type: string; value: string; start: number },
  code: string,
  body: { type: string; end: number }[],
) {
  const imports = body.findLast((node) => node.type === "ImportDeclaration");
  if (imports === undefined || comment.type !== "Line") return false;
  // The rest of the last import's line, a blank one, the copyright lines
  // already there, and the start of this comment's line.
  const [rest, blank, ...above] = code
    .slice(imports.end, comment.start)
    .split(/\r?\n/);
  const link = (value: string) => value.slice(value.indexOf(": ") + 2);
  return (
    rest === "" &&
    blank === "" &&
    above.pop() === "" &&
    LICENSE_LINE.test(comment.value) &&
    above.every(
      (line) =>
        line.startsWith("//") &&
        LICENSE_LINE.test(line.slice(2)) &&
        link(line) !== link(comment.value),
    )
  );
}
