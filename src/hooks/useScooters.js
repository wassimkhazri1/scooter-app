import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { trottinettesAPI } from "../api/client";
import useResumeRide from "./useResumeRide";

export const TUNIS = { latitude: 36.8065, longitude: 10.1815 };

export const COULEURS = {
  disponible: "#00C853",
  reservee: "#FFC107",
  en_location: "#2196F3",
  maintenance: "#FF9800",
  hors_service: "#F44336",
};

export default function useScooters() {
  useResumeRide();
  const [scooters, setScooters] = useState([]);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const { data } = await trottinettesAPI.getAll();
      // Sequelize renvoie les DECIMAL sous forme de texte
      setScooters(
        data.map((s) => ({
          ...s,
          latitude: Number(s.latitude),
          longitude: Number(s.longitude),
        })),
      );
      setError(null);
    } catch (e) {
      setError("Impossible de charger les trottinettes : " + e.message);
    }
  }, []);

  // Recharge à chaque retour sur la carte (après une réservation, etc.)
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return { scooters, error, reload: load };
}
