import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { APIProvider, Map, Marker } from "@vis.gl/react-google-maps";
import useScooters, { TUNIS, COULEURS } from "../hooks/useScooters";
import ScooterCard from "../components/ScooterCard";

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

// Point coloré selon le statut
const icone = (couleur) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><circle cx="14" cy="14" r="11" fill="${couleur}" stroke="white" stroke-width="3"/></svg>`,
  );

export default function HomeScreen({ navigation }) {
  const { scooters, error } = useScooters();
  const [selectedId, setSelectedId] = useState(null);
  const selected = scooters.find((s) => s.id_trottinette === selectedId);

  return (
    <View style={styles.container}>
      {error && <Text style={styles.error}>{error}</Text>}
      <APIProvider apiKey={API_KEY}>
        <Map
          style={{ width: "100%", height: "100%" }}
          defaultCenter={{ lat: TUNIS.latitude, lng: TUNIS.longitude }}
          defaultZoom={14}
          onClick={() => setSelectedId(null)}
        >
          {scooters.map((s) => (
            <Marker
              key={s.id_trottinette}
              position={{ lat: s.latitude, lng: s.longitude }}
              icon={icone(COULEURS[s.statut])}
              title={s.numero_serie}
              onClick={() => setSelectedId(s.id_trottinette)}
            />
          ))}
        </Map>
      </APIProvider>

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
  error: { padding: 12, color: "#b00020" },
  card: { position: "absolute", left: 16, right: 16, bottom: 24 },
});
