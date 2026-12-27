import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, Platform, StyleSheet } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";
import useScooters, { TUNIS, COULEURS } from "../hooks/useScooters";
import ScooterCard from "../components/ScooterCard";

const ZOOM = { latitudeDelta: 0.04, longitudeDelta: 0.04 };

export default function HomeScreen({ navigation }) {
  const { scooters, error, reload } = useScooters();
  const [selectedId, setSelectedId] = useState(null);
  const [located, setLocated] = useState(false);
  const map = useRef(null);
  const selected = scooters.find((s) => s.id_trottinette === selectedId);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") return;
        setLocated(true);
        const { coords } = await Location.getCurrentPositionAsync({});
        map.current?.animateToRegion({ ...coords, ...ZOOM });
      } catch (e) {
        console.warn(e.message); // on reste centré sur Tunis
      }
    })();
  }, []);

  return (
    <View style={styles.container}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
        initialRegion={{ ...TUNIS, ...ZOOM }}
        showsUserLocation={located}
        onPress={(e) => {
          if (e.nativeEvent.action !== "marker-press") setSelectedId(null);
        }}
      >
        {scooters.map((s) => (
          <Marker
            key={`${s.id_trottinette}-${s.statut}`}
            coordinate={{ latitude: s.latitude, longitude: s.longitude }}
            pinColor={COULEURS[s.statut]}
            onPress={() => setSelectedId(s.id_trottinette)}
          />
        ))}
      </MapView>

      <Pressable style={styles.reload} onPress={reload}>
        <Text>{error ?? `${scooters.length} trottinettes · Actualiser`}</Text>
      </Pressable>

      {selected && (
        <View style={styles.card}>
          <ScooterCard
            scooter={selected}
            onPress={() =>
              navigation.navigate("Reservation", { scooter: selected })
            }
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  reload: {
    position: "absolute",
    top: 48,
    alignSelf: "center",
    maxWidth: "90%",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 24,
    elevation: 3,
  },
  card: { position: "absolute", left: 16, right: 16, bottom: 4 },
});
