import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function Settings() {
  return (
    <Accordion multiple defaultValue={["profile", "billing"]}>
      <AccordionItem value="profile">
        <AccordionTrigger>Profile</AccordionTrigger>
        <AccordionContent>Your name and photo.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="billing">
        <AccordionTrigger>Billing</AccordionTrigger>
        <AccordionContent>Your plan and invoices.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="team" disabled>
        <AccordionTrigger>Team</AccordionTrigger>
        <AccordionContent>Who can see this.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
