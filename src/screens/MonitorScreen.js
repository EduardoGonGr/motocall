import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { collection, query, orderBy, onSnapshot, limit, doc, updateDoc } from 'firebase/firestore'; 
import { db } from '../config/firebase';

export default function MonitorScreen() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const q = query(
      collection(db, "alerts"),
      orderBy("timestamp", "desc"),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alertsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAlerts(alertsData);
    });

    return () => unsubscribe(); 
  }, []);

  const openMaps = (lat, long) => {
    if(!lat || !long) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${long}`;
    Linking.openURL(url);
  };

  const callUser = (phone) => {
    if(phone) Linking.openURL(`tel:${phone}`);
  };

  // --- NUEVA FUNCIÓN: Resolver Alerta ---
  const resolveAlert = async (alertId) => {
    try {
      const alertRef = doc(db, "alerts", alertId);
      await updateDoc(alertRef, {
        status: 'RESOLVED'
      });
      // No necesitamos actualizar el estado manual, onSnapshot lo hará solo
    } catch (error) {
      Alert.alert("Error", "No se pudo actualizar la alerta");
    }
  };

  const renderItem = ({ item }) => {
    const date = item.timestamp ? new Date(item.timestamp.seconds * 1000).toLocaleTimeString() : '...';
    const isEmergency = item.status === 'ACTIVE';
    const medical = item.medicalSnapshot || {}; 

    return (
      <View style={[styles.card, isEmergency ? styles.activeCard : styles.historyCard]}>
        {/* Cabecera */}
        <View style={styles.cardHeader}>
          <Text style={styles.timeText}>{date}</Text>
          <View style={[styles.badge, { backgroundColor: isEmergency ? '#d32f2f' : '#4caf50' }]}>
            <Text style={styles.badgeText}>{isEmergency ? 'ACTIVO' : 'RESUELTO'}</Text>
          </View>
        </View>

        <Text style={styles.alertTitle}>
          {isEmergency ? '🚨 ACCIDENTE DETECTADO' : '✅ INCIDENTE ATENDIDO'}
        </Text>
        
        {/* Nombre corregido para que no salga "Desconocido" si falta el dato */}
        <Text style={styles.userName}>
          {medical.fullName ? medical.fullName.toUpperCase() : 'USUARIO SIN NOMBRE'}
        </Text>

        {isEmergency && (
          <View style={styles.medicalBox}>
            <Text style={styles.medicalHeader}>FICHA MÉDICA DE EMERGENCIA:</Text>
            
            <View style={styles.medicalRow}>
              <Text style={styles.medicalLabel}>Sangre:</Text>
              <Text style={styles.medicalValue}>{medical.bloodType || 'No registrado'}</Text>
            </View>
            
            <View style={styles.medicalRow}>
              <Text style={styles.medicalLabel}>Alergias:</Text>
              <Text style={styles.medicalValue}>
                {/* Lógica mejorada para mostrar alergias */}
                {Array.isArray(medical.allergies) && medical.allergies.length > 0 
                  ? medical.allergies.join(', ') 
                  : (medical.allergies || 'Ninguna conocida')}
              </Text>
            </View>
            
            <View style={styles.medicalRow}>
              <Text style={styles.medicalLabel}>Seguro:</Text>
              <Text style={styles.medicalValue}>{medical.insurance || 'No registrado'}</Text>
            </View>
          </View>
        )}

        {/* Botones de Acción */}
        {isEmergency ? (
          <View style={styles.actionButtonsContainer}>
            <View style={styles.actionButtons}>
              {item.location && (
                <TouchableOpacity 
                  style={styles.mapButton}
                  onPress={() => openMaps(item.location.latitude, item.location.longitude)}
                >
                  <Text style={styles.btnText}>📍 MAPA</Text>
                </TouchableOpacity>
              )}
              
              {medical.phone && (
                <TouchableOpacity 
                  style={styles.callButton}
                  onPress={() => callUser(medical.phone)}
                >
                  <Text style={styles.btnText}>📞 LLAMAR</Text>
                </TouchableOpacity>
              )}
            </View>
            
            {/* --- NUEVO BOTÓN: Atender Alerta --- */}
            <TouchableOpacity 
              style={styles.resolveButton}
              onPress={() => resolveAlert(item.id)}
            >
              <Text style={styles.resolveText}>MARCAR COMO ATENDIDO / FALSO</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.resolvedText}>Este incidente ya ha sido cerrado.</Text>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Centro de Monitoreo</Text>
      <FlatList
        data={alerts}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#121212' },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white', marginTop: 30, marginBottom: 20 },
  
  card: { padding: 15, borderRadius: 12, marginBottom: 20, elevation: 3 },
  activeCard: { backgroundColor: '#2a0a0a', borderWidth: 1, borderColor: '#ef5350' }, 
  historyCard: { backgroundColor: '#1e1e1e', opacity: 0.6 }, // Más oscuro si está resuelto

  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  timeText: { color: '#bbb', fontSize: 12 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },

  alertTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 2 },
  userName: { color: '#4fc3f7', fontSize: 20, fontWeight: 'bold', marginBottom: 15 },

  medicalBox: { backgroundColor: 'rgba(239, 83, 80, 0.1)', padding: 10, borderRadius: 8, marginBottom: 15 },
  medicalHeader: { color: '#ef5350', fontSize: 12, fontWeight: 'bold', marginBottom: 5 },
  medicalRow: { flexDirection: 'row', marginBottom: 3 },
  medicalLabel: { color: '#aaa', width: 70, fontSize: 14 },
  medicalValue: { color: 'white', fontWeight: 'bold', flex: 1, fontSize: 14 },

  actionButtonsContainer: { gap: 10 },
  actionButtons: { flexDirection: 'row', gap: 10 },
  mapButton: { flex: 1, backgroundColor: '#fff', padding: 12, borderRadius: 8, alignItems: 'center' },
  callButton: { flex: 1, backgroundColor: '#2e7d32', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#000', fontWeight: 'bold', fontSize: 12 },
  
  resolveButton: { backgroundColor: '#424242', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 5 },
  resolveText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  resolvedText: { color: '#666', fontStyle: 'italic', textAlign: 'center', marginTop: 10 }
});