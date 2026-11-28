import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useAuth } from "../context/AuthContext";

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    mot_de_passe: "",
    telephone: "",
  });
  const [loading, setLoading] = useState(false);

  const update = (k, v) => setForm({ ...form, [k]: v });

  const handleRegister = async () => {
    if (Object.values(form).some((v) => !v))
      return Alert.alert("Erreur", "Tous les champs sont requis");
    if (form.telephone.length !== 8)
      return Alert.alert("Erreur", "Téléphone = 8 chiffres");

    setLoading(true);
    try {
      await register({ ...form, role: "client" });
    } catch (e) {
      Alert.alert("Erreur", e.response?.data?.message || "Échec inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Créer un compte</Text>

      {[
        ["nom", "Nom"],
        ["prenom", "Prénom"],
        ["email", "Email"],
        ["mot_de_passe", "Mot de passe"],
        ["telephone", "Téléphone (8 chiffres)"],
      ].map(([key, label]) => (
        <TextInput
          key={key}
          style={styles.input}
          placeholder={label}
          value={form[key]}
          onChangeText={(v) => update(key, v)}
          secureTextEntry={key === "mot_de_passe"}
          keyboardType={
            key === "email"
              ? "email-address"
              : key === "telephone"
                ? "numeric"
                : "default"
          }
          autoCapitalize="none"
        />
      ))}

      <TouchableOpacity
        style={styles.btn}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>S'inscrire</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.link}>Déjà un compte ? Connecte-toi</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: "#fff",
    flexGrow: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 24,
    color: "#00C853",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  btn: {
    backgroundColor: "#00C853",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  link: { textAlign: "center", marginTop: 20, color: "#00C853" },
});
