import { initializeApp } from "firebase/app";
// Importamos 'initializeAuth' en lugar de 'getAuth' para configuración avanzada
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from "firebase/firestore";
// Importamos la librería que acabas de instalar
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDTHW_9skcV-7Whb-RLztNCdTFSNXYK9w0",
  authDomain: "motocall-eee16.firebaseapp.com",
  projectId: "motocall-eee16",
  storageBucket: "motocall-eee16.firebasestorage.app",
  messagingSenderId: "959347098182",
  appId: "1:959347098182:web:e49db26b7eab4442704047"
};



const app = initializeApp(firebaseConfig);

// Inicializamos Auth con persistencia en el dispositivo
// Esto permite que el usuario siga logueado aunque cierre la app
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export const db = getFirestore(app)