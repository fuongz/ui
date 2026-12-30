import {
  Frame,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/ui/frame";

export function FileFrame() {
  return (
    <Frame render={<figure />}>
      <FrameHeader render={<figcaption />}>
        <FrameTitle>Files</FrameTitle>
      </FrameHeader>
      <FramePanel render={<ul />} className="divide-y p-0">
        <li className="p-3">README.md</li>
        <li className="p-3">package.json</li>
      </FramePanel>
    </Frame>
  );
}
