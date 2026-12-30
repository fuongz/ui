import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function SettingsTabs() {
  return (
    <Tabs defaultValue="account">
      <TabsList aria-label="Settings">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="account">Your name and email.</TabsContent>
      <TabsContent value="password">Change how you sign in.</TabsContent>
    </Tabs>
  );
}

// The pill with no box around the row.
export function ActivityTabs() {
  return (
    <Tabs defaultValue="daily">
      <TabsList variant="ghost" aria-label="Activity">
        <TabsTrigger value="daily">Daily</TabsTrigger>
        <TabsTrigger value="weekly">Weekly</TabsTrigger>
      </TabsList>
      <TabsContent value="daily">Since midnight.</TabsContent>
      <TabsContent value="weekly">The last seven days.</TabsContent>
    </Tabs>
  );
}

// The underline, and the tabs one under another.
export function ProjectTabs() {
  return (
    <Tabs defaultValue="overview" orientation="vertical">
      <TabsList variant="line" aria-label="Project">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">All at a glance.</TabsContent>
      <TabsContent value="billing">Plan and invoices.</TabsContent>
    </Tabs>
  );
}
