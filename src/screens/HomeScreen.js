import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { trottinettesAPI } from "../api/client";
import { useAuth } from "../context/AuthContext";
import ScooterCard from "../components/ScooterCard";

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [scooters, setScooters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const { data } = await trottinettesAPI.getAll();
      setScooters(data);
    } catch (e) {
      console.warn(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, []);

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Salut {user?.prenom} 👋</Text>
      <Text style={styles.sub}>Trottinettes disponibles autour de toi</Text>

      <FlatList
        data={scooters}
        keyExtractor={(item) => String(item.id_trottinette)}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        renderItem={({ item }) => (
          <ScooterCard
            scooter={item}
            onPress={() =>
              navigation.navigate("Reservation", { scooter: item })
            }
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucune trottinette dispo 😢</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5", padding: 16 },
  header: { fontSize: 24, fontWeight: "bold", marginTop: 8 },
  sub: { color: "#666", marginBottom: 16 },
  empty: { textAlign: "center", marginTop: 40, color: "#999" },
});
