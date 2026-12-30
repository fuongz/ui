import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
