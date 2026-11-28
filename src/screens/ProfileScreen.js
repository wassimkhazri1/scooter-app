import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mon profil</Text>

      <View style={styles.card}>
        <Text style={styles.name}>
          {user?.prenom} {user?.nom}
        </Text>
        <Text style={styles.info}>📧 {user?.email}</Text>
        <Text style={styles.info}>📞 {user?.telephone}</Text>
        <Text style={styles.info}>🔑 Rôle : {user?.role}</Text>
      </View>

      <TouchableOpacity style={styles.btn} onPress={logout}>
        <Text style={styles.btnText}>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#fff" },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 24 },
  card: { backgroundColor: "#f5f5f5", padding: 20, borderRadius: 12 },
  name: { fontSize: 22, fontWeight: "bold", marginBottom: 8, color: "#00C853" },
  info: { fontSize: 15, color: "#444", marginTop: 6 },
  btn: {
    backgroundColor: "#F44336",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 32,
  },
  btnText: { color: "#fff", fontWeight: "bold" },
});
