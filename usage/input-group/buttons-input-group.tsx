import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

export function InviteLink({ url }: { url: string }) {
  return (
    <InputGroup className="w-72">
      <InputGroupInput aria-label="Invite link" readOnly value={url} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton onClick={() => navigator.clipboard.writeText(url)}>
          Copy
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
