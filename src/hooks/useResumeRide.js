import { useCallback } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { reservationsAPI } from "../api/client";

// Si une course est encore ouverte côté serveur, on revient sur son écran
export default function useResumeRide() {
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      reservationsAPI
        .getCurrent()
        .then(({ data }) => {
          if (data.location) {
            navigation.navigate("Ride", { location: data.location });
          }
        })
        .catch((e) => console.warn("Course en cours :", e.message));
    }, [navigation]),
  );
}
