import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as Location from "expo-location";
import { locationsAPI } from "../api/client";
import useRideReminder from "../hooks/useRideReminder";

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function RideScreen({ route, navigation }) {
  const { location } = route.params;
  const [seconds, setSeconds] = useState(0);
  const [distance, setDistance] = useState(0);
  const [ending, setEnding] = useState(false);
  const lastPos = useRef(null);
  const subscriptionRef = useRef(null);
  useRideReminder();

  useEffect(() => {
    let isMounted = true;

    const startWatching = async () => {
      // Demander la permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Erreur", "Permission de localisation refusée");
        return;
      }

      // Suivre la position en temps réel
      subscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 5, // mètres
        },
        (pos) => {
          if (!isMounted) return;
          const { latitude, longitude } = pos.coords;
          if (lastPos.current) {
            const d = haversine(
              lastPos.current.latitude,
              lastPos.current.longitude,
              latitude,
              longitude,
            );
            setDistance((prev) => prev + d);
          }
          lastPos.current = { latitude, longitude };
        },
      );
    };

    startWatching();

    const debut = new Date(location.date_debut).getTime();
    const tick = () =>
      setSeconds(Math.max(0, Math.floor((Date.now() - debut) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    // const timer = setInterval(() => setSeconds((s) => s + 1), 1000);

    return () => {
      isMounted = false;
      clearInterval(timer);
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
      }
    };
  }, []);

  const handleEnd = async () => {
    setEnding(true);
    try {
      console.log("1. Début de handleEnd");

      // On remplace la demande GPS par des coordonnées en dur pour tester
      // const lat_fin = 36.8065;
      // const lon_fin = 10.1815;
      // Position GPS, sinon position de départ du trajet
      let coords;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          ({ coords } = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          }));
        }
      } catch (e) {
        console.warn("GPS indisponible :", e.message);
      }

      // TEST uniquement : remplace le GPS (à supprimer ensuite)
      //coords = { latitude: 36.81, longitude: 10.19 };
      const lat_fin = coords?.latitude ?? Number(location.latitude_debut);
      const lon_fin = coords?.longitude ?? Number(location.longitude_debut);

      console.log("2. ID Réservation :", location.id_reservation);

      const { data } = await locationsAPI.terminer(
        location.id_reservation,
        lat_fin,
        lon_fin,
      );

      console.log("3. Réponse du serveur :", data);

      // Tentative de navigation
      navigation.replace("Payment", { data });
      console.log("4. Navigation déclenchée !");
    } catch (e) {
      console.error("Erreur attrapée :", e);
      Alert.alert(
        "Erreur",
        e.response?.data?.error || e.message || "Erreur inconnue",
      );
      setEnding(false);
    }
  };

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🛴 En course</Text>

      <View style={styles.statBox}>
        <Text style={styles.statLabel}>Durée</Text>
        <Text style={styles.statValue}>
          {String(minutes).padStart(2, "0")}:{String(secs).padStart(2, "0")}
        </Text>
      </View>

      <View style={styles.statBox}>
        <Text style={styles.statLabel}>Distance</Text>
        <Text style={styles.statValue}>{distance.toFixed(2)} km</Text>
      </View>

      <View style={styles.statBox}>
        <Text style={styles.statLabel}>Coût estimé</Text>
        <Text style={styles.statValue}>
          {(1 + minutes * 0.3).toFixed(3)} DT
        </Text>
      </View>

      <TouchableOpacity
        style={styles.btnEnd}
        onPress={handleEnd}
        disabled={ending}
      >
        {ending ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>Terminer la course</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#fff",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 32,
  },
  statBox: {
    backgroundColor: "#f4f4f4",
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: "center",
  },
  statLabel: { color: "#666", fontSize: 14, marginBottom: 4 },
  statValue: { fontSize: 28, fontWeight: "bold", color: "#00C853" },
  btnEnd: {
    backgroundColor: "#F44336",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
  },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 17 },
});
