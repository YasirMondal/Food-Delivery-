import {
  View,
  Text,
  FlatList,
  TextInput,
  Button,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";

const REST_API = "http://192.168.0.101:8002";
const ORDER_API = "http://192.168.0.101:8001";

export default function MenuScreen() {
  const { restaurantId } = useLocalSearchParams();
  const router = useRouter();

  const [menu, setMenu] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => {
    if (!restaurantId) return;

    fetch(`${REST_API}/restaurants/${restaurantId}/menu`)
      .then(res => res.json())
      .then(setMenu)
      .catch(err => console.log("MENU ERROR:", err));
  }, [restaurantId]);

  async function placeOrder(item: any) {
    if (!name || !contact || !address) {
      Alert.alert("Fill name, contact and address");
      return;
    }

    const res = await fetch(`${ORDER_API}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        restaurant_id: restaurantId,
        customer_name: name,
        customer_contact: contact,
        delivery_address: address,
        items: [
          {
            menu_item_id: item.id,
            quantity: 1,
          },
        ],
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      Alert.alert("Order failed", JSON.stringify(data));
      return;
    }

    router.push({
      pathname: "/order",
      params: { orderId: data.order_id },
    });
  }

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 18 }}>Your Details</Text>

      <TextInput
        placeholder="Name"
        value={name}
        onChangeText={setName}
        style={{ borderWidth: 1, padding: 8, marginVertical: 5 }}
      />

      <TextInput
        placeholder="Contact"
        value={contact}
        onChangeText={setContact}
        keyboardType="phone-pad"
        style={{ borderWidth: 1, padding: 8, marginVertical: 5 }}
      />

      <TextInput
        placeholder="Address"
        value={address}
        onChangeText={setAddress}
        style={{ borderWidth: 1, padding: 8, marginVertical: 5 }}
      />

      <Text style={{ fontSize: 18, marginTop: 15 }}>Menu</Text>

      <FlatList
        data={menu}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={{ marginVertical: 10 }}>
            <Text>
              {item.name} – ₹{item.price}
            </Text>
            <Button title="Order" onPress={() => placeOrder(item)} />
          </View>
        )}
      />
    </View>
  );
}
