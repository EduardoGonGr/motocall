import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Vibration, Alert, ActivityIndicator } from 'react-native';
import { addDoc, collection, serverTimestamp, doc, getDoc } from 'firebase/firestore'; 
import { auth, db } from '../config/firebase';
// Mantenemos el GPS simulado por ahora como pediste
const MOCK_GPS = { latitude: 19.432608, longitude: -99.133209, speed: 85 }; 

export default function EmergencyScreen({ navigation }) {
  const [seconds, setSeconds] = useState(10); 
  const [status, setStatus] = useState('COUNTDOWN'); 

  useEffect(() => {
    Vibration.vibrate([500, 500, 500]);
    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          sendAlertWithMedicalData(); // <--- Nueva función mejorada
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const sendAlertWithMedicalData = async () => {
    setStatus('SENDING');
    try {
      const user = auth.currentUser;
      
      // 1. Obtener Ficha Médica del Usuario
      // Esto asegura que enviamos los datos actualizados al momento del choque
      let medicalSnapshot = {};
      const userDoc = await getDoc(doc(db, "users", user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        medicalSnapshot = {
          fullName: userData.personalInfo?.fullName || 'Desconocido',
          bloodType: userData.medicalInfo?.bloodType || 'No especificado',
          allergies: userData.medicalInfo?.allergies || [],
          insurance: userData.medicalInfo?.insuranceProvider || 'Ninguno',
          phone: userData.personalInfo?.phone || ''
        };
      }

      // 2. Subir Alerta Completa
      await addDoc(collection(db, "alerts"), {
        userId: user.uid,
        status: "ACTIVE",
        timestamp: serverTimestamp(),
        location: MOCK_GPS,
        type: "CRASH_DETECTED",
        medicalSnapshot: medicalSnapshot // <--- Adjuntamos los datos aquí
      });

      setStatus('SENT');
      Vibration.vibrate(1000); 

    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Fallo al subir alerta.");
      navigation.replace('Home');
    }
  };

  const cancelAlert = () => {
    setStatus('CANCELLED');
    navigation.replace('Home');
  };

  return (
    <View style={[styles.container, status === 'SENT' ? styles.sentBg : styles.alertBg]}>
      {status === 'COUNTDOWN' && (
        <>
          <Text style={styles.title}>¡GOLPE DETECTADO!</Text>
          <Text style={styles.subTitle}>Enviando datos médicos en:</Text>
          <Text style={styles.counter}>{seconds}</Text>
          <TouchableOpacity style={styles.cancelButton} onPress={cancelAlert}>
            <Text style={styles.cancelText}>ESTOY BIEN (CANCELAR)</Text>
          </TouchableOpacity>
        </>
      )}

      {status === 'SENDING' && (
        <>
           <ActivityIndicator size="large" color="#fff" />
           <Text style={styles.title}>Subiendo Ficha Médica...</Text>
        </>
      )}

      {status === 'SENT' && (
        <>
          <Text style={styles.title}>¡ALERTA ENVIADA!</Text>
          <Text style={styles.subTitle}>Tus datos médicos y ubicación han sido recibidos.</Text>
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
  alertBg: { backgroundColor: '#b71c1c' },
  sentBg: { backgroundColor: '#1b5e20' },
  title: { color: 'white', fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  subTitle: { color: '#ffcdd2', fontSize: 18, marginBottom: 20, textAlign: 'center' },
  counter: { color: 'white', fontSize: 100, fontWeight: 'bold', marginVertical: 20 },
  cancelButton: { backgroundColor: 'white', paddingVertical: 20, paddingHorizontal: 40, borderRadius: 50, width: '100%', alignItems: 'center' },
  cancelText: { color: '#b71c1c', fontSize: 20, fontWeight: 'bold' },
  homeButton: { backgroundColor: 'white', padding: 15, borderRadius: 10, marginTop: 30 },
  homeText: { color: '#1b5e20', fontWeight: 'bold' }
});