import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="restaurants"
        options={{ title: "Restaurants" }}
      />
      <Tabs.Screen
        name="menu"
        options={{ title: "Menu" }}
      />
      <Tabs.Screen
        name="order"
        options={{ title: "Order" }}
      />
    </Tabs>
  );
}
