import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "#/registry/ui/frame";

// Each part under its own name, with two panels to show how they stack.
export default function FrameDemo() {
  return (
    <Frame className="w-full max-w-80">
      <FrameHeader>
        <FrameTitle>Title</FrameTitle>
        <FrameDescription>Description</FrameDescription>
      </FrameHeader>
      <FramePanel>Panel</FramePanel>
      <FramePanel>Second panel</FramePanel>
      <FrameFooter>Footer</FrameFooter>
    </Frame>
  );
}
