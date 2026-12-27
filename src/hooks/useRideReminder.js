import { useEffect } from "react";
import { AppState, Platform } from "react-native";

// Rappel local quand l'utilisateur quitte l'application pendant une course
export default function useRideReminder() {
  useEffect(() => {
    if (Platform.OS === "web") return;
    let Notifications;
    try {
      Notifications = require("expo-notifications");
    } catch (e) {
      console.warn("Notifications indisponibles :", e.message);
      return;
    }
    const ID = "course-en-cours";
    const annuler = () => {
      Notifications.cancelScheduledNotificationAsync(ID).catch(() => {});
      Notifications.dismissNotificationAsync(ID).catch(() => {});
    };

    (async () => {
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("course", {
          name: "Course en cours",
          importance: Notifications.AndroidImportance.HIGH,
        });
      }
      await Notifications.requestPermissionsAsync();
    })().catch((e) => console.warn(e.message));

    const ecoute = AppState.addEventListener("change", (etat) => {
      if (etat === "active") return annuler();
      if (etat !== "background") return;
      Notifications.scheduleNotificationAsync({
        identifier: ID,
        content: {
          title: "🛴 Course toujours en cours",
          body: "Revenez dans l'application pour continuer, ou terminer, payer et garer la trottinette.",
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
          channelId: "course",
        },
      }).catch((e) => console.warn(e.message));
    });

    return () => {
      ecoute.remove();
      annuler(); // course terminée
    };
  }, []);
}
