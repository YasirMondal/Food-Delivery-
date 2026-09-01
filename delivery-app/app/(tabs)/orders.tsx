import { View, Text, FlatList, Button, Alert } from "react-native";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";

const ORDER_API = "http://192.168.0.101:8001";

export default function OrdersScreen() {
  const [orders, setOrders] = useState<any[]>([]);
  const router = useRouter();

  async function loadOrders() {
    try {
      const res = await fetch(`${ORDER_API}/orders/available`);
      const text = await res.text();
      console.log("READY ORDERS RAW:", text);

      if (!res.ok) {
        Alert.alert("Error", text);
        return;
      }

      setOrders(JSON.parse(text));
    } catch (e: any) {
      Alert.alert("Network error", e.message);
    }
  }

  async function accept(orderId: string) {
    const res = await fetch(
      `${ORDER_API}/orders/${orderId}/assign`,
      { method: "POST" }
    );

    const text = await res.text();
    console.log("ASSIGN RAW:", text);

    if (!res.ok) {
      Alert.alert("Error", text);
      return;
    }

    router.replace({
      pathname: "/(tabs)/active",
      params: { orderId },
    });
  }

  useEffect(() => {
    loadOrders();
    const i = setInterval(loadOrders, 5000);
    return () => clearInterval(i);
  }, []);

  return (
    <View style={{ padding: 20 }}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text>No orders available</Text>
        }
        renderItem={({ item }) => (
          <View
            style={{
              borderWidth: 1,
              padding: 10,
              marginBottom: 12,
            }}
          >
            <Text style={{ fontWeight: "bold" }}>
              Customer: {item.customer_name}
            </Text>
            <Text>Contact: {item.customer_contact}</Text>
            <Text>Address: {item.delivery_address}</Text>

            <Text style={{ marginTop: 6 }}>Items:</Text>
            {item.order_items.map((oi: any, idx: number) => (
              <Text key={idx}>
                • {oi.menu_items.name} × {oi.quantity}
              </Text>
            ))}

            <Button
              title="Accept Delivery"
              onPress={() => accept(item.id)}
            />
          </View>
        )}
      />
    </View>
  );
}
