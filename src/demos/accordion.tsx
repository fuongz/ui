import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "#/registry/ui/accordion";

const ROWS = [
  {
    value: "shipping",
    title: "When will my order ship?",
    body: "Within two working days.",
  },
  {
    value: "returns",
    title: "Can I return it?",
    body: "Yes, for 30 days after it arrives.",
  },
  {
    value: "support",
    title: "Who do I ask for help?",
    body: "Write to us from your order page.",
  },
];

export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["shipping"]} className="max-w-sm">
      {ROWS.map(({ value, title, body }) => (
        <AccordionItem key={value} value={value}>
          <AccordionTrigger>{title}</AccordionTrigger>
          <AccordionContent>{body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
