import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

//const API_URL = "http://localhost:3000"; // ⚠️ Remplace par ton IP
const API_URL = "http://192.168.8.100:3000";
const client = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Injection du token JWT dans chaque requête
client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Endpoints
export const authAPI = {
  login: (email, mot_de_passe) =>
    client.post("/auth/login", { email, mot_de_passe }),
  register: (data) => client.post("/auth/register", data),
  me: () => client.get("/auth/me"),
};

export const trottinettesAPI = {
  getAll: () => client.get("/scooters"),
  getNearby: (lat, lng) =>
    client.get("/trottinettes/nearby", { params: { lat, lng } }),
  getOne: (id) => client.get(`/trottinettes/${id}`),
};
export const reservationsAPI = {
  // On envoie exactement le champ attendu par le back-end
  create: (id_trottinette) => client.post("/reservations", { id_trottinette }),

  getMine: () => client.get("/reservations/mes-reservations"),
  cancel: (id) => client.patch(`/reservations/${id}/annuler`),
  getCurrent: () => client.get("/reservations/en-cours"),
};

export const locationsAPI = {
  // Démarrer une location -> correspond au POST /reservations/:id/demarrer du back-end
  demarrer: (id_reservation) =>
    client.post(`/reservations/${id_reservation}/demarrer`),

  // Terminer une location -> correspond au POST /reservations/:id/terminer du back-end
  terminer: (id_reservation, latitude_fin, longitude_fin) =>
    client.post(`/reservations/${id_reservation}/terminer`, {
      latitude_fin,
      longitude_fin,
    }),

  // (Optionnel) Si tu as une route pour récupérer les locations
  // getMine: () => client.get("/locations/me"),
};

export const paiementsAPI = {
  create: (id_location, moyen_paiement) =>
    client.post("/payments", { id_location, moyen_paiement }),
  getMine: () => client.get("/payments/historique"),
};

export const tarifsAPI = {
  getCurrent: () => client.get("/tarifs/current"),
};

export default client;
