import { View, Text, Button, FlatList, Alert } from "react-native";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

const REST_API = "http://192.168.0.101:8002";
const ORDER_API = "http://192.168.0.101:8001";

export default function OrdersScreen() {
  const [orders, setOrders] = useState<any[]>([]);

  async function loadOrders() {
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return;

    // 1️⃣ Get vendor restaurants
    const r = await fetch(`${REST_API}/vendors/${user.id}/restaurants`);
    const rText = await r.text();
    console.log("REST RAW:", rText);

    if (!r.ok) {
      Alert.alert("Error", rText);
      return;
    }

    const restaurants = JSON.parse(rText);
    if (restaurants.length === 0) return;

    const restaurantId = restaurants[0].id;

    // 2️⃣ Get orders
    const o = await fetch(
      `${REST_API}/restaurants/${restaurantId}/orders`
    );
    const oText = await o.text();
    console.log("ORDERS RAW:", oText);

    if (!o.ok) {
      Alert.alert("Error", oText);
      return;
    }

    // ✅ FIX: backend returns array directly
    setOrders(JSON.parse(oText));
  }

  async function action(orderId: string, type: string) {
    const res = await fetch(
      `${ORDER_API}/orders/${orderId}/${type}`,
      { method: "POST" }
    );

    const text = await res.text();
    console.log("ACTION RAW:", text);

    if (!res.ok) {
      Alert.alert("Error", text);
      return;
    }

    loadOrders();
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
        renderItem={({ item }) => (
          <View
            style={{
              marginBottom: 15,
              borderWidth: 1,
              padding: 10,
            }}
          >
            <Text>ID: {item.id}</Text>
            <Text>Status: {item.status}</Text>
            <Text>Customer: {item.customer_name}</Text>
            <Text>Address: {item.delivery_address}</Text>

            <Text style={{ marginTop: 5 }}>Items:</Text>
            {item.order_items.map((oi: any, idx: number) => (
              <Text key={idx}>
                • {oi.menu_items.name} × {oi.quantity}
              </Text>
            ))}

            {item.status === "PLACED" && (
              <>
                <Button
                  title="Accept"
                  onPress={() => action(item.id, "accept")}
                />
                <Button
                  title="Reject"
                  onPress={() => action(item.id, "reject")}
                />
              </>
            )}

            {item.status === "ACCEPTED_BY_VENDOR" && (
              <Button
                title="Mark Ready"
                onPress={() => action(item.id, "ready")}
              />
            )}
          </View>
        )}
      />
    </View>
  );
}
