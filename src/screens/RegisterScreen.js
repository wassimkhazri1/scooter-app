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
  Platform,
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

  // Alert.alert n'affiche rien sur le web
  const erreur = (message) =>
    Platform.OS === "web"
      ? window.alert(message)
      : Alert.alert("Erreur", message);

  const handleRegister = async () => {
    const data = {
      ...form,
      email: form.email.trim().toLowerCase(),
      telephone: form.telephone.trim(),
    };
    if (Object.values(data).some((v) => !v))
      return erreur("Tous les champs sont requis");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
      return erreur("Adresse email invalide");
    if (!/^\d{8}$/.test(data.telephone))
      return erreur("Téléphone = 8 chiffres");

    setLoading(true);
    try {
      await register(data);
    } catch (e) {
      erreur(e.response?.data?.error || "Échec inscription");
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
