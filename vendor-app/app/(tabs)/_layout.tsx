import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="restaurant"
        options={{ title: "Restaurant" }}
      />
      <Tabs.Screen
        name="menu"
        options={{ title: "Menu" }}
      />
      <Tabs.Screen
        name="orders"
        options={{ title: "Orders" }}
      />
    </Tabs>
  );
}
