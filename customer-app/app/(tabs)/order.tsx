import { View, Text } from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";

const ORDER_API = "http://192.168.0.101:8001";

export default function OrderScreen() {
  const { orderId } = useLocalSearchParams();
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (!orderId) return;

    const load = async () => {
      const res = await fetch(`${ORDER_API}/orders/${orderId}`);
      const data = await res.json();
      if (res.ok) setOrder(data);
    };

    load();
    const i = setInterval(load, 5000);
    return () => clearInterval(i);
  }, [orderId]);

  if (!orderId) {
    return (
      <View style={{ padding: 20 }}>
        <Text>Invalid order reference</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={{ padding: 20 }}>
        <Text>Loading order...</Text>
      </View>
    );
  }

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 18 }}>Order Status</Text>
      <Text>ID: {order.id}</Text>
      <Text>Status: {order.status}</Text>
      <Text>Name: {order.customer_name}</Text>
      <Text>Contact: {order.customer_contact}</Text>
      <Text>Address: {order.delivery_address}</Text>
    </View>
  );
}
