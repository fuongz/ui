import { Input } from "@/components/ui/input";

export function EmailField() {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      Email
      <Input type="email" placeholder="you@example.com" />
    </label>
  );
}
