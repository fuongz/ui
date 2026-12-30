import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/registry/ui/tabs";

// Each look and each direction, once. The two that lie flat share a column.
const COLUMNS = [
  [
    {
      label: "Settings",
      variant: "default",
      orientation: "horizontal",
      tabs: [
        { name: "Account", body: "Your name and email." },
        { name: "Password", body: "Change how you sign in." },
        { name: "Team", body: "Who can see this." },
      ],
    },
    {
      label: "Activity",
      variant: "ghost",
      orientation: "horizontal",
      tabs: [
        { name: "Daily", body: "Since midnight." },
        { name: "Weekly", body: "The last seven days." },
        { name: "Monthly", body: "The last thirty days." },
      ],
    },
  ],
  [
    {
      label: "Project",
      variant: "line",
      orientation: "vertical",
      tabs: [
        { name: "Overview", body: "All at a glance." },
        { name: "Usage", body: "Requests this month." },
        { name: "Billing", body: "Plan and invoices." },
      ],
    },
  ],
] as const;

export default function TabsDemo() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-10">
      {COLUMNS.map((column) => (
        // As wide whichever shows, so nothing beside it moves.
        <div
          key={column[0].variant}
          className="flex w-64 max-w-full flex-col gap-6"
        >
          {column.map(({ label, variant, orientation, tabs }) => (
            <Tabs
              key={variant}
              defaultValue={tabs[0].name}
              orientation={orientation}
              className="items-start gap-3"
            >
              <TabsList variant={variant} activateOnFocus aria-label={label}>
                {tabs.map(({ name }) => (
                  <TabsTrigger key={name} value={name}>
                    {name}
                  </TabsTrigger>
                ))}
              </TabsList>
              {tabs.map(({ name, body }) => (
                <TabsContent key={name} value={name} className="py-1">
                  {body}
                </TabsContent>
              ))}
            </Tabs>
          ))}
        </div>
      ))}
    </div>
  );
}
