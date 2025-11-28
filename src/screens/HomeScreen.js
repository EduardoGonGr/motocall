import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { auth, db } from '../config/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function HomeScreen({ navigation }) {
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const docRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserName(docSnap.data().personalInfo?.fullName || 'Motociclista');
          }
        }
      } catch (error) { console.log(error); } 
      finally { setLoading(false); }
    };
    fetchUserData();
  }, []);

  const handleLogout = () => {
    auth.signOut();
    navigation.replace('Login');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hola,</Text>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.name}>{userName}</Text>}
        <Text style={styles.status}>Estado: 🛡️ Sistema Activo</Text>
      </View>

      <View style={styles.content}>
        {/* Sección Motociclista */}
        <Text style={styles.sectionTitle}>MODO MOTOCICLISTA</Text>
        
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Conexión Sensor</Text>
          <Text style={styles.cardStatus}>🔴 Desconectado</Text>
          <TouchableOpacity style={styles.connectButton}>
            <Text style={styles.connectText}>Vincular Bluetooth</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.sosButton} 
          onPress={() => navigation.navigate('Emergency')}
        >
          <Text style={styles.sosTitle}>SIMULAR ACCIDENTE</Text>
          <Text style={styles.sosSubtitle}>(Toque para probar alarma)</Text>
        </TouchableOpacity>

        {/* Sección Familiar - AQUÍ ESTÁ EL BOTÓN QUE FALTABA */}
        <Text style={styles.sectionTitle}>MODO FAMILIAR</Text>
        <TouchableOpacity 
          style={styles.monitorButton} 
          onPress={() => navigation.navigate('Monitor')}
        >
          <Text style={styles.monitorText}>🔍 Ir al Centro de Monitoreo</Text>
        </TouchableOpacity>

      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#333', padding: 30, paddingBottom: 50, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  greeting: { color: '#aaa', fontSize: 16 },
  name: { color: 'white', fontSize: 28, fontWeight: 'bold' },
  status: { color: '#4caf50', marginTop: 10, fontWeight: 'bold' },
  content: { flex: 1, padding: 20, marginTop: -30 },
  sectionTitle: { color: '#888', fontWeight: 'bold', marginTop: 20, marginBottom: 10, fontSize: 12 },
  card: { backgroundColor: 'white', padding: 20, borderRadius: 15, elevation: 3, marginBottom: 20 },
  cardTitle: { fontSize: 16, color: '#666', marginBottom: 5 },
  cardStatus: { fontSize: 18, fontWeight: 'bold', color: '#d32f2f', marginBottom: 15 },
  connectButton: { backgroundColor: '#eee', padding: 10, borderRadius: 8, alignItems: 'center' },
  connectText: { color: '#333', fontWeight: 'bold' },
  sosButton: { backgroundColor: '#ff9800', padding: 30, borderRadius: 20, alignItems: 'center', elevation: 5 },
  sosTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  sosSubtitle: { color: 'rgba(255,255,255,0.8)', marginTop: 5 },
  monitorButton: { backgroundColor: '#2196f3', padding: 15, borderRadius: 10, alignItems: 'center', elevation: 2 },
  monitorText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  logoutButton: { alignSelf: 'center', marginVertical: 30, padding: 10 },
  logoutText: { color: '#666' }
});