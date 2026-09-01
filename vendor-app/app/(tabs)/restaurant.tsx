import { View, Text, TextInput, Button, Alert } from "react-native";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

const REST_API = "http://192.168.0.101:8002";

export default function RestaurantScreen() {
  const [restaurant, setRestaurant] = useState<any>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadRestaurant() {
    const { data } = await supabase.auth.getUser();
    const user = data.user;

    if (!user) {
      console.log("User not ready yet");
      return;
    }

    try {
      const res = await fetch(`${REST_API}/restaurants`);
      const text = await res.text();
      console.log("RESTAURANTS RAW:", text);

      if (!res.ok) {
        Alert.alert("Error loading restaurants", text);
        return;
      }

      const all = JSON.parse(text);
      const mine = all.filter(
        (r: any) => r.vendor_id === user.id
      );

      if (mine.length > 0) {
        setRestaurant(mine[0]);
      }
    } catch (e: any) {
      console.error("LOAD REST EXCEPTION:", e.message);
      Alert.alert("Network / Parse error", e.message);
    }
  }

  async function createRestaurant() {
    if (!name.trim()) {
      Alert.alert("Name required");
      return;
    }

    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return;

    setLoading(true);

    try {
      const res = await fetch(`${REST_API}/restaurants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendor_id: user.id,
          name,
        }),
      });

      const text = await res.text();
      console.log("CREATE REST RAW:", text);

      if (!res.ok) {
        Alert.alert("Create failed", text);
        return;
      }

      setName("");
      loadRestaurant();
    } catch (e: any) {
      console.error("CREATE REST EXCEPTION:", e.message);
      Alert.alert("Network error", e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRestaurant();
  }, []);

  if (restaurant) {
    return (
      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 18 }}>Restaurant</Text>
        <Text style={{ marginTop: 10 }}>{restaurant.name}</Text>
      </View>
    );
  }

  return (
    <View style={{ padding: 20 }}>
      <Text>Create Restaurant</Text>
      <TextInput
        placeholder="Restaurant name"
        value={name}
        onChangeText={setName}
        style={{ borderWidth: 1, padding: 8, marginVertical: 10 }}
      />
      <Button
        title={loading ? "Creating..." : "Create"}
        onPress={createRestaurant}
        disabled={loading}
      />
    </View>
  );
}
