import React, { useRef } from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

// Monté seulement pendant le scan : chaque ouverture repart à zéro
export default function QRScanner({ onScan, onClose }) {
  const [permission, requestPermission] = useCameraPermissions();
  const scanned = useRef(false); // évite plusieurs lectures du même code

  const handleScan = ({ data }) => {
    if (scanned.current) return;
    scanned.current = true;
    onScan(data);
  };

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {permission?.granted ? (
          <CameraView
            style={styles.camera}
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={handleScan}
          />
        ) : (
          <Pressable style={styles.btn} onPress={requestPermission}>
            <Text style={styles.text}>Autoriser la caméra</Text>
          </Pressable>
        )}
        <Text style={styles.text}>Scannez le QR code de la trottinette</Text>
        <Pressable style={styles.btn} onPress={onClose}>
          <Text style={styles.text}>Annuler</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", justifyContent: "center" },
  camera: { flex: 1 },
  text: { color: "#fff", textAlign: "center", fontSize: 16, padding: 8 },
  btn: { padding: 14 },
});
