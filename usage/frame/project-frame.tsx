import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/ui/frame";

export function ProjectFrame() {
  return (
    <Frame render={<section aria-labelledby="project" />}>
      <FrameHeader>
        <FrameTitle render={<h2 id="project">Project</h2>} />
        <FrameDescription>Updated today</FrameDescription>
      </FrameHeader>
      <FramePanel>Three tasks are open.</FramePanel>
      <FramePanel>One review is waiting.</FramePanel>
      <FrameFooter>Visible to your team.</FrameFooter>
    </Frame>
  );
}

// A list as the panel. It brings its own padding, row by row.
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
