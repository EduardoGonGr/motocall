import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore'; 
import { auth, db } from '../config/firebase';

export default function RegisterScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  
  // Estado para el formulario
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    bloodType: '',
    allergies: '',
    insurance: ''
  });

  const updateField = (key, value) => {
    setFormData({ ...formData, [key]: value });
  };

  const handleRegister = async () => {
    // 1. Validaciones básicas
    if (!formData.email || !formData.password || !formData.fullName || !formData.phone) {
      Alert.alert('Faltan datos', 'Por favor llena todos los campos obligatorios (*)');
      return;
    }

    setLoading(true);
    try {
      // 2. Crear usuario en Auth (Correo y Pass)
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // 3. Guardar Ficha Médica en Firestore (Base de Datos)
      // Usamos el UID del usuario como ID del documento
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: formData.email,
        createdAt: new Date(),
        personalInfo: {
          fullName: formData.fullName,
          phone: formData.phone,
        },
        medicalInfo: {
          bloodType: formData.bloodType || 'No especificado',
          allergies: formData.allergies ? formData.allergies.split(',') : [], // Convertimos texto a lista
          insuranceProvider: formData.insurance || 'Ninguno'
        },
        settings: {
          sensitivity: 'MEDIUM'
        }
      });

      Alert.alert('¡Éxito!', 'Cuenta creada correctamente', [
        { text: 'OK', onPress: () => navigation.replace('Home') }
      ]);

    } catch (error) {
      Alert.alert('Error al registrar', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerText}>Datos de la Cuenta (*)</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Nombre Completo *"
        value={formData.fullName}
        onChangeText={(t) => updateField('fullName', t)}
      />
      <TextInput
        style={styles.input}
        placeholder="Correo Electrónico *"
        keyboardType="email-address"
        autoCapitalize="none"
        value={formData.email}
        onChangeText={(t) => updateField('email', t)}
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña (Mínimo 6 caracteres) *"
        secureTextEntry
        value={formData.password}
        onChangeText={(t) => updateField('password', t)}
      />
      <TextInput
        style={styles.input}
        placeholder="Teléfono (Para emergencias) *"
        keyboardType="phone-pad"
        value={formData.phone}
        onChangeText={(t) => updateField('phone', t)}
      />

      <Text style={styles.headerText}>Ficha Médica (Vital)</Text>
      <Text style={styles.infoText}>Esta información se mostrará a tus contactos en caso de accidente.</Text>

      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1, marginRight: 10 }]}
          placeholder="Tipo de Sangre (Ej: O+)"
          value={formData.bloodType}
          onChangeText={(t) => updateField('bloodType', t)}
        />
        <TextInput
          style={[styles.input, { flex: 2 }]}
          placeholder="Aseguradora"
          value={formData.insurance}
          onChangeText={(t) => updateField('insurance', t)}
        />
      </View>

      <TextInput
        style={styles.input}
        placeholder="Alergias (Separadas por coma)"
        value={formData.allergies}
        onChangeText={(t) => updateField('allergies', t)}
      />

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>GUARDAR Y CREAR CUENTA</Text>}
      </TouchableOpacity>
      
      {/* Espacio extra al final para el scroll */}
      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  headerText: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 10, marginBottom: 10 },
  infoText: { fontSize: 12, color: '#666', marginBottom: 15, fontStyle: 'italic' },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#ddd' },
  row: { flexDirection: 'row' },
  button: { backgroundColor: '#2e7d32', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});