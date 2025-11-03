import { useState } from 'react';
import { Alert } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../../app/config/firebaseConfig';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/appNavigation';

type Nav = StackNavigationProp<RootStackParamList, 'Login'>;

export default function useLoginController(navigation: Nav) {
  // 🔹 Dados padrão para testes
  const [email, setEmail] = useState('madame@gmail.com');
  const [password, setPassword] = useState('Madame@123');

  const [obscure, setObscure] = useState(true);
  const [loading, setLoading] = useState(false);

  const toggleObscure = () => setObscure((o) => !o);

  const submit = async () => {
    if (!email || !password) {
      Alert.alert('Aviso', 'Preencha todos os campos.');
      return;
    }

    try {
      setLoading(true);
      const cred = await signInWithEmailAndPassword(auth, email, password);

      // ✅ Login bem-sucedido → vai direto para Home
      navigation.navigate('Home');
    } catch (err: any) {
      console.error('[LoginController] error:', err);
      Alert.alert('Erro', 'Email ou senha incorretos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    obscure,
    toggleObscure,
    submit,
    loading,
  };
}
