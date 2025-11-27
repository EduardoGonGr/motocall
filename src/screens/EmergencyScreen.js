import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Vibration, Alert } from 'react-native';
import { doc, addDoc, collection, serverTimestamp } from 'firebase/firestore'; 
import { auth, db } from '../config/firebase';
// NOTA: Para GPS real usaremos 'expo-location' más adelante.

export default function EmergencyScreen({ navigation }) {
  const [seconds, setSeconds] = useState(10); // 10 segundos para pruebas (en real usar 30)
  const [status, setStatus] = useState('COUNTDOWN'); // COUNTDOWN | SENDING | SENT

  useEffect(() => {
    // Vibrar patrón SOS al iniciar
    Vibration.vibrate([500, 500, 500]);

    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          sendAlert(); // Tiempo agotado: Enviar ayuda
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const sendAlert = async () => {
    setStatus('SENDING');
    try {
      const user = auth.currentUser;
      
      // 1. Aquí capturaríamos el GPS real
      const mockLocation = {
        latitude: 19.432608, 
        longitude: -99.133209,
        speed: 85
      };

      // 2. Subir alerta a Firebase
      await addDoc(collection(db, "alerts"), {
        userId: user.uid,
        status: "ACTIVE",
        timestamp: serverTimestamp(),
        location: mockLocation,
        type: "CRASH_DETECTED"
      });

      setStatus('SENT');
      Vibration.vibrate(1000); // Vibración larga de confirmación

    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo enviar la alerta. Reintentando...");
    }
  };

  const cancelAlert = () => {
    setStatus('CANCELLED');
    navigation.replace('Home'); // Volver al inicio
  };

  return (
    <View style={[styles.container, status === 'SENT' ? styles.sentBg : styles.alertBg]}>
      
      {status === 'COUNTDOWN' && (
        <>
          <Text style={styles.title}>¡GOLPE DETECTADO!</Text>
          <Text style={styles.subTitle}>Enviando ayuda en:</Text>
          <Text style={styles.counter}>{seconds}</Text>
          <Text style={styles.hint}>Si estás bien, cancela ahora.</Text>
          
          <TouchableOpacity style={styles.cancelButton} onPress={cancelAlert}>
            <Text style={styles.cancelText}>ESTOY BIEN (CANCELAR)</Text>
          </TouchableOpacity>
        </>
      )}

      {status === 'SENDING' && (
        <Text style={styles.title}>Enviando Ubicación...</Text>
      )}

      {status === 'SENT' && (
        <>
          <Text style={styles.title}>¡AYUDA EN CAMINO!</Text>
          <Text style={styles.subTitle}>Tus contactos han sido notificados.</Text>
          <TouchableOpacity style={styles.homeButton} onPress={() => navigation.replace('Home')}>
            <Text style={styles.homeText}>Volver al Inicio</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  alertBg: { backgroundColor: '#b71c1c' }, // Rojo oscuro
  sentBg: { backgroundColor: '#1b5e20' },  // Verde éxito
  title: { color: 'white', fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  subTitle: { color: '#ffcdd2', fontSize: 18, marginBottom: 20 },
  counter: { color: 'white', fontSize: 120, fontWeight: 'bold', marginVertical: 20 },
  hint: { color: 'white', marginBottom: 40 },
  cancelButton: { backgroundColor: 'white', paddingVertical: 20, paddingHorizontal: 40, borderRadius: 50, width: '100%', alignItems: 'center' },
  cancelText: { color: '#b71c1c', fontSize: 20, fontWeight: 'bold' },
  homeButton: { backgroundColor: 'white', padding: 15, borderRadius: 10, marginTop: 30 },
  homeText: { color: '#1b5e20', fontWeight: 'bold' }
});