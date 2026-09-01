import { View, Text, Button, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

const ORDER_API = "http://192.168.0.101:8001";

export default function ActiveDeliveryScreen() {
  const { orderId } = useLocalSearchParams();
  const router = useRouter();

  async function markDelivered() {
    const res = await fetch(
      `${ORDER_API}/orders/${orderId}/delivered`,
      { method: "POST" }
    );

    const text = await res.text();
    console.log("DELIVERED RAW:", text);

    if (!res.ok) {
      Alert.alert("Error", text);
      return;
    }

    router.replace("/(tabs)/orders");
  }

  if (!orderId) {
    return (
      <View style={{ padding: 20 }}>
        <Text>No active delivery</Text>
      </View>
    );
  }

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 18, marginBottom: 10 }}>
        Active Delivery
      </Text>

      <Text>Order ID:</Text>
      <Text selectable>{orderId}</Text>

      <View style={{ marginTop: 20 }}>
        <Button
          title="Mark Delivered"
          onPress={markDelivered}
        />
      </View>
    </View>
  );
}
