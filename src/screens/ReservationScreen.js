import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import * as Location from "expo-location";
import { reservationsAPI, locationsAPI } from "../api/client";
import QRScanner from "../components/QRScanner";

export default function ReservationScreen({ route, navigation }) {
  const { scooter } = route.params;
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [scanning, setScanning] = useState(false);

  // On ne réserve que si le QR code correspond à la trottinette choisie
  const handleScan = (code) => {
    setScanning(false);
    if (code.trim() === scooter.numero_serie) {
      handleReserve();
      return;
    }
    const message = `Vous avez scanné "${code}", mais vous avez choisi ${scooter.numero_serie}. Choisissez sur la carte la trottinette qui est devant vous.`;
    if (Platform.OS === "web") {
      window.alert(message);
      navigation.popToTop();
    } else {
      Alert.alert("Mauvaise trottinette", message, [
        { text: "Retour à la carte", onPress: () => navigation.popToTop() },
      ]);
    }
  };
  useEffect(() => {
    (async () => {
      const storedToken = await AsyncStorage.getItem("token");
      const storedUser = await AsyncStorage.getItem("user");
      if (storedToken && storedUser) {
        const parsedUser = JSON.parse(storedUser);
        //  setToken(storedToken);
        setUser(parsedUser);
      }
      setLoading(false);
    })();
  }, []);
  const getCurrentPosition = async () => {
    // Demander la permission
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      throw new Error("Permission de localisation refusée");
    }

    // Récupérer la position
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    return location;
  };

  const handleReserve = async () => {
    setLoading(true);
    try {
      // 1. Récupération de l'ID (on vérifie ce qu'il y a dedans)
      const idTrottinette = scooter.scooterId || scooter.id_trottinette;
      console.log("1. ID Trottinette à envoyer :", idTrottinette);

      if (!idTrottinette) {
        throw new Error(
          "L'ID de la trottinette est introuvable dans l'objet scooter",
        );
      }

      // 2. Création de la réservation
      const { data: resData } = await reservationsAPI.create(idTrottinette);
      console.log("2. Réponse du back (réservation) :", resData);

      // Vérification de la structure de la réponse
      const idReservation =
        resData?.reservation?.id_reservation || resData?.id_reservation;
      if (!idReservation) {
        throw new Error(
          "Impossible de trouver l'ID de la réservation dans la réponse",
        );
      }
      console.log("3. ID Réservation :", idReservation);

      // 3. Démarrage de la location
      const { data: locData } = await locationsAPI.demarrer(idReservation);
      console.log("4. Réponse du back (démarrage) :", locData);

      // 4. Navigation
      navigation.replace("Ride", { location: locData?.location || locData });
    } catch (e) {
      // Affichage complet de l'erreur pour comprendre
      console.error("Erreur complète :", e);
      console.error("Réponse serveur :", e.response?.data);

      Alert.alert(
        "Erreur",
        e.response?.data?.error ||
          e.message ||
          "Une erreur inconnue est survenue",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🛴 {scooter.numero_serie}</Text>
      <Text style={styles.info}>🔋 Batterie : {scooter.niveau_batterie}%</Text>
      <Text style={styles.info}>
        📍 {parseFloat(scooter.latitude).toFixed(5)},{" "}
        {parseFloat(scooter.longitude).toFixed(5)}
      </Text>

      <Text style={styles.note}>
        En réservant, tu acceptes les conditions d'utilisation. Le
        déverrouillage coûte 1 DT + 0.3 DT/min.
      </Text>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => setScanning(true)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>Réserver & Démarrer</Text>
        )}
      </TouchableOpacity>

      {scanning && (
        <QRScanner onScan={handleScan} onClose={() => setScanning(false)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#fff" },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 16 },
  info: { fontSize: 16, marginBottom: 6, color: "#444" },
  note: { marginTop: 24, color: "#777", fontStyle: "italic" },
  btn: {
    backgroundColor: "#00C853",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 32,
  },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 17 },
});
