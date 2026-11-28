import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const statusColor = {
  disponible: "#00C853",
  reservee: "#FFC107",
  en_location: "#2196F3",
  maintenance: "#FF9800",
  hors_service: "#F44336",
};

export default function ScooterCard({ scooter, onPress }) {
  const disabled = scooter.statut !== "disponible";

  return (
    <TouchableOpacity
      style={[styles.card, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <View style={styles.header}>
        <Text style={styles.serial}>🛴 {scooter.numero_serie}</Text>
        <View
          style={[
            styles.badge,
            { backgroundColor: statusColor[scooter.statut] },
          ]}
        >
          <Text style={styles.badgeText}>{scooter.statut}</Text>
        </View>
      </View>

      <Text style={styles.info}>🔋 Batterie : {scooter.niveau_batterie}%</Text>
      <Text style={styles.info}>
        📍 {parseFloat(scooter.latitude).toFixed(4)},{" "}
        {parseFloat(scooter.longitude).toFixed(4)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  disabled: { opacity: 0.5 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  serial: { fontSize: 16, fontWeight: "bold" },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  info: { color: "#555", fontSize: 14, marginTop: 2 },
});
