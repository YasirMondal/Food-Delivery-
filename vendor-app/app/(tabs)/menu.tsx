import { View, Text, TextInput, Button, FlatList, Alert } from "react-native";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

const REST_API = "http://192.168.0.101:8002";

export default function MenuScreen() {
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [menu, setMenu] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  async function loadMenu() {
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return;

    const r = await fetch(`${REST_API}/vendors/${user.id}/restaurants`);
    const rText = await r.text();
    console.log("RESTAURANT RAW:", rText);

    if (!r.ok) throw new Error(rText);

    const restaurants = JSON.parse(rText);
    if (restaurants.length === 0) return;

    const id = restaurants[0].id;
    setRestaurantId(id);

    const m = await fetch(`${REST_API}/restaurants/${id}/menu`);
    const mText = await m.text();
    console.log("MENU RAW:", mText);

    if (!m.ok) throw new Error(mText);

    setMenu(JSON.parse(mText));
  }

  async function addItem() {
    if (!restaurantId || !name || !price) {
      Alert.alert("All fields required");
      return;
    }

    const res = await fetch(`${REST_API}/menu-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        restaurant_id: restaurantId,
        name,
        price: Number(price),
      }),
    });

    const text = await res.text();
    console.log("ADD ITEM RAW:", text);

    if (!res.ok) {
      Alert.alert("Error", text);
      return;
    }

    setName("");
    setPrice("");
    loadMenu();
  }

  useEffect(() => {
    loadMenu();
  }, []);

  return (
    <View style={{ padding: 20 }}>
      <Text>Add Menu Item</Text>

      <TextInput
        placeholder="Item name"
        value={name}
        onChangeText={setName}
        style={{ borderWidth: 1, padding: 8, marginVertical: 5 }}
      />
      <TextInput
        placeholder="Price"
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
        style={{ borderWidth: 1, padding: 8, marginVertical: 5 }}
      />

      <Button title="Add" onPress={addItem} />

      <Text style={{ marginTop: 20 }}>Menu</Text>
      <FlatList
        data={menu}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <Text>{item.name} - ₹{item.price}</Text>
        )}
      />
    </View>
  );
}
