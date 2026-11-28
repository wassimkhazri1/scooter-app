import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import { paiementsAPI } from "../api/client";

export default function PaymentScreen({ route, navigation }) {
  const { data } = route.params || {};
  const { location, montant, duree, distance } = data || {};

  const [method, setMethod] = useState("carte_bancaire");
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    setLoading(true);
    try {
      await paiementsAPI.create(location.id_location, method);

      if (Platform.OS === "web") {
        window.alert("✅ Paiement effectué. Merci pour ta course !");
        // On retourne à l'écran principal (qui contient les onglets)
        navigation.popToTop();
      } else {
        Alert.alert("✅ Paiement effectué", "Merci pour ta course !", [
          {
            text: "OK",
            onPress: () => {
              navigation.popToTop();
            },
          },
        ]);
      }
    } catch (e) {
      console.error("Erreur paiement:", e);
      Alert.alert("Erreur", e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!data || !location) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#00C853" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>💳 Paiement</Text>

      <View style={styles.box}>
        <Text style={styles.label}>Durée</Text>
        <Text style={styles.value}>{duree} min</Text>
      </View>
      <View style={styles.box}>
        <Text style={styles.label}>Distance</Text>
        <Text style={styles.value}>{distance} km</Text>
      </View>
      <View style={styles.boxHighlight}>
        <Text style={styles.label}>Total à payer</Text>
        <Text style={styles.total}>{montant} DT</Text>
      </View>

      <Text style={styles.subtitle}>Moyen de paiement</Text>

      {[
        ["carte_bancaire", "💳 Carte bancaire"],
        ["portefeuille_electronique", "📱 Portefeuille électronique"],
      ].map(([key, label]) => (
        <TouchableOpacity
          key={key}
          style={[styles.methodBtn, method === key && styles.methodActive]}
          onPress={() => setMethod(key)}
        >
          <Text
            style={[styles.methodText, method === key && { color: "#fff" }]}
          >
            {label}
          </Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={styles.btn}
        onPress={handlePay}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>Payer {montant} DT</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

// ... (Garde tes styles inchangés)
const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#fff" },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 24,
  },
  box: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    marginBottom: 8,
  },
  boxHighlight: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#E8F5E9",
    borderRadius: 10,
    marginVertical: 12,
  },
  label: { color: "#555", fontSize: 15 },
  value: { fontWeight: "600" },
  total: { fontWeight: "bold", color: "#00C853", fontSize: 20 },
  subtitle: { fontSize: 16, fontWeight: "600", marginTop: 16, marginBottom: 8 },
  methodBtn: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    alignItems: "center",
  },
  methodActive: { backgroundColor: "#00C853", borderColor: "#00C853" },
  methodText: { fontWeight: "600", color: "#333" },
  btn: {
    backgroundColor: "#00C853",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
  },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 17 },
});
