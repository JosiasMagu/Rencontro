import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';
import { Platform } from 'react-native';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  Auth,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  Firestore,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚙️ Configuração do projeto Firebase
const firebaseConfig = {
  apiKey: 'AIzaSyAkVPXnagbC9ew6R4QaAeJtWCTNh2dgq9k',
  authDomain: 'reencontro-39c1c.firebaseapp.com',
  projectId: 'reencontro-39c1c',
  storageBucket: 'reencontro-39c1c.appspot.com',
  messagingSenderId: '239840229263',
  appId: '1:239840229263:web:ced7add6a34dbf707f3dfa',
};

// === Inicialização segura ===
const app: FirebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// === Autenticação (compatível com Expo e React Native) ===
let auth: Auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    auth = getAuth(app);
  }
}

// === Firestore (força long polling no mobile) ===
let db: Firestore;
try {
  db = initializeFirestore(app, { experimentalForceLongPolling: true });
} catch {
  db = getFirestore(app);
}

// === 🚀 Mensagem automática de boas-vindas ===
onAuthStateChanged(auth, async (user) => {
  if (!user) return; // se não estiver logado, ignora

  try {
    // Verifica se já existe mensagem de boas-vindas
    const notifRef = collection(db, 'notifications');
    const q = query(
      notifRef,
      where('userId', '==', user.uid),
      where('title', '==', '🎉 Bem-vindo ao Reencontro!')
    );
    const snap = await getDocs(q);

    // Se não houver, cria a notificação
    if (snap.empty) {
      await addDoc(notifRef, {
        userId: user.uid,
        title: '🎉 Bem-vindo ao Reencontro!',
        message: 'Estamos felizes por tê-lo(a) aqui 😊',
        read: false,
        createdAt: serverTimestamp(),
      });
      console.log('[NOTIF] Mensagem de boas-vindas criada para', user.email);
    }
  } catch (error) {
    console.warn('[NOTIF] Falha ao criar notificação de boas-vindas:', error);
  }
});

export { app, auth, db };
