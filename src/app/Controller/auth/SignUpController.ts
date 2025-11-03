import { useState } from 'react';
import { Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/appNavigation';
import SignUpService from '../../Services/auth/SignUpService';
import UserModel from '../../Model/auth/user_model';

// Define tipo de navegação da tela de SignUp
type NavigationProps = StackNavigationProp<RootStackParamList, 'SignUp'>;

export default function useSignUpController(navigation: NavigationProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [obscure, setObscure] = useState(true);

  const _service = new SignUpService();
  const toggleObscure = () => setObscure(!obscure);

  const submit = async () => {
    if (loading) return;

    if (!name.trim() || !phone.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios.');
      return;
    }

    setLoading(true);
    const { success, message } = await _service.signUp(
      new UserModel({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password,
      })
    );
    setLoading(false);

    if (success) {
      Alert.alert('✅ Sucesso', message, [
        { text: 'Continuar', onPress: () => navigation.navigate('Login') },
      ]);
    } else {
      Alert.alert('❌ Erro', message);
    }
  };

  const goToLogin = () => navigation.navigate('Login');

  return {
    name,
    setName,
    phone,
    setPhone,
    email,
    setEmail,
    password,
    setPassword,
    loading,
    obscure,
    toggleObscure,
    submit,
    goToLogin,
  };
}
