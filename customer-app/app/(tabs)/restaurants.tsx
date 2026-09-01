import { View, Text, FlatList, Pressable } from "react-native";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";

const REST_API = "http://192.168.0.101:8002";

export default function RestaurantScreen() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch(`${REST_API}/restaurants`)
      .then(res => res.json())
      .then(setRestaurants)
      .catch(err => console.log("RESTAURANT ERROR:", err));
  }, []);

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 20, marginBottom: 10 }}>
        Restaurants
      </Text>

      <FlatList
        data={restaurants}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <Pressable
            style={{ paddingVertical: 12 }}
            onPress={() =>
              router.push({
                pathname: "/menu",
                params: { restaurantId: item.id },
              })
            }
          >
            <Text style={{ fontSize: 16 }}>{item.name}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}
