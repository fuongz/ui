import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SubscribeForm() {
  return (
    <form
      action="/subscribe"
      method="post"
      className="flex flex-col items-start gap-2"
    >
      <label htmlFor="email" className="text-sm font-medium">
        Email
      </label>
      <Input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        className="w-64"
      />
      <Button type="submit">Subscribe</Button>
    </form>
  );
}
