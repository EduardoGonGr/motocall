import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Importamos todas tus pantallas
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import EmergencyScreen from './src/screens/EmergencyScreen';
import MonitorScreen from './src/screens/MonitorScreen'; // <--- Importamos la pantalla de Monitor

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        
        {/* Pantalla de Inicio de Sesión (Sin barra superior) */}
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />
        
        {/* Pantalla de Registro */}
        <Stack.Screen 
          name="Register" 
          component={RegisterScreen} 
          options={{ title: 'Crear Cuenta Médica' }} 
        />
        
        {/* Pantalla Principal (Home) */}
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ headerShown: false }} 
        />
        
        {/* Pantalla de Emergencia (Sin barra y bloqueada para no volver atrás fácilmente) */}
        <Stack.Screen 
          name="Emergency" 
          component={EmergencyScreen} 
          options={{ 
            headerShown: false, 
            gestureEnabled: false 
          }} 
        />
        
        {/* Nueva Pantalla de Monitoreo (Con estilo oscuro) */}
        <Stack.Screen 
          name="Monitor" 
          component={MonitorScreen} 
          options={{ 
            title: 'Monitoreo Familiar',
            headerStyle: { backgroundColor: '#121212' }, // Barra negra
            headerTintColor: '#fff' // Texto blanco
          }} 
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}