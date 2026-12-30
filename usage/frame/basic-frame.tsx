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
    <Frame>
      <FrameHeader>
        <FrameTitle>Project</FrameTitle>
        <FrameDescription>Updated today</FrameDescription>
      </FrameHeader>
      <FramePanel>Three tasks are open.</FramePanel>
      <FrameFooter>Visible to your team.</FrameFooter>
    </Frame>
  );
}
