import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export function SignUpForm() {
  return (
    <form
      action="/sign-up"
      method="post"
      className="flex flex-col items-start gap-2"
    >
      <div className="flex min-h-10 items-center gap-3 text-sm">
        <Checkbox id="terms" name="terms" required />
        <label htmlFor="terms">Accept the terms</label>
      </div>
      <Button type="submit">Sign up</Button>
    </form>
  );
}
