import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function Questions() {
  return (
    <Accordion defaultValue={["shipping"]}>
      <AccordionItem value="shipping">
        <AccordionTrigger>When will my order ship?</AccordionTrigger>
        <AccordionContent>Within two working days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Can I return it?</AccordionTrigger>
        <AccordionContent>Yes, for 30 days after it arrives.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
