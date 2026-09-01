import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="orders"
        options={{ title: "Available Orders" }}
      />
      <Tabs.Screen
        name="active"
        options={{ title: "Active Delivery" }}
      />
    </Tabs>
  );
}
