import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";

export function MessageForm() {
  return (
    <form action="/messages" method="post" className="w-full max-w-sm">
      <InputGroup>
        <InputGroupTextarea name="message" aria-label="Message" required />
        <InputGroupAddon align="block-end">
          <InputGroupButton type="submit" className="ms-auto">
            Send
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
