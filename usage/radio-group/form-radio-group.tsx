import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const row = "flex min-h-10 items-center gap-3 text-sm";

export function BillingForm() {
  return (
    <form
      action="/billing"
      method="post"
      className="flex flex-col items-start gap-2"
    >
      <p id="billing" className="text-sm font-medium">
        Billing
      </p>
      <RadioGroup
        aria-labelledby="billing"
        name="billing"
        required
        className="gap-0"
      >
        <label className={row}>
          <RadioGroupItem value="month" />
          Monthly
        </label>
        <label className={row}>
          <RadioGroupItem value="year" />
          Yearly
        </label>
      </RadioGroup>
      <Button type="submit">Continue</Button>
    </form>
  );
}
