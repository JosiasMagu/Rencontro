import { useState } from 'react';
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
  const [error, setError] = useState<string | null>(null);

  const toggleObscure = () => setObscure((o) => !o);

  const submit = async () => {
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Preencha todos os campos.');
      return;
    }

    try {
      setLoading(true);

      await signInWithEmailAndPassword(auth, email, password);

      navigation.navigate('Home');

    } catch (err: any) {

      // ❌ Removemos console.error (não pode aparecer para o usuário)
      // console.error('[LoginController] error:', err);

      if (err.code === 'auth/invalid-email') {
        setError('Formato de email inválido.');
      } 
      else if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Email ou senha incorretos.');
      } 
      else if (err.code === 'auth/user-not-found') {
        setError('Este usuário não existe.');
      }
      else {
        setError('Ocorreu um erro. Tente novamente.');
      }
    }

    setLoading(false);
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
    error,
  };
}
