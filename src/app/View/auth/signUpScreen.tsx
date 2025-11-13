import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RootStackParamList } from '../../navigation/appNavigation';
import SignUpService from '../../Services/auth/SignUpService';
import UserModel from '../../Model/auth/user_model';

const kPrimary = '#0A57CC';
const kPrimaryDark = '#083D8F';

type NavigationProps = StackNavigationProp<RootStackParamList, 'SignUp'>;

const SignUpScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProps>();
  const service = new SignUpService();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [obscure, setObscure] = useState(true);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateFields = () => {
    const newErrors: any = {};

    // ✅ Nome com 2 palavras
    if (!name.trim() || name.trim().split(' ').length < 2) {
      newErrors.name = 'Digite pelo menos dois nomes.';
    }

    // ✅ Telefone: começa com 8 e segundo dígito entre 2 e 8 + máximo 9 dígitos
    const phoneRegex = /^8[2-8]\d{7}$/;
    if (!phoneRegex.test(phone)) {
      newErrors.phone = 'Número deve iniciar com 8 e o segundo dígito entre 2 e 8 (ex: 84xxxxxxx).';
    }

    // ✅ Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) newErrors.email = 'E-mail inválido.';

    // ✅ Senha já estava bem
    const passRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=]).{6,}$/;
    if (!passRegex.test(password))
      newErrors.password = 'Mínimo 6 caracteres, 1 maiúscula, 1 número e 1 símbolo.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = async () => {
    if (!validateFields()) return;

    setLoading(true);

    const { success, message } = await service.signUp(
      new UserModel({ name, phone: `+258${phone}`, email, password })
    );

    setLoading(false);

    if (success) {
      navigation.replace('Login');
    } else {
      // ✅ Se o email já existir
      if (message.includes('email-already-in-use')) {
        setErrors({ email: 'Este email já está registrado.' });
      } else {
        setErrors({ email: message });
      }
    }
  };

  // ✅ Impedir digitação incorreta no telefone
  const handlePhoneChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 9);
    setPhone(cleaned);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.headerContainer}>
          <LinearGradient colors={[kPrimary, kPrimaryDark]} style={styles.headerBlob} />
          <Text style={styles.headerTitle}>Inscrever</Text>
        </View>

        <View style={{ height: 40 }} />

        <View style={styles.form}>
          {/* Nome */}
          <Text style={styles.label}>Nome</Text>
          <TextInput
            style={[styles.input, errors.name && { borderColor: 'red' }]}
            placeholder="Ex: João José Sitole"
            value={name}
            onChangeText={setName}
          />
          {errors.name && <Text style={styles.error}>{errors.name}</Text>}

          {/* Celular */}
          <Text style={[styles.label, { marginTop: 14 }]}>Celular</Text>

          <View style={[styles.input, { flexDirection: 'row', alignItems: 'center' }, errors.phone && { borderColor: 'red' }]}>
            <Text style={{ color: kPrimaryDark, fontWeight: '700', marginRight: 6 }}>+258</Text>

            <TextInput
              style={{ flex: 1, paddingVertical: 0 }}
              placeholder="84xxxxxxx"
              keyboardType="numeric"
              maxLength={9}
              value={phone}
              onChangeText={handlePhoneChange}
            />
          </View>

          {errors.phone && <Text style={styles.error}>{errors.phone}</Text>}


          {/* Email */}
          <Text style={[styles.label, { marginTop: 14 }]}>Email</Text>
          <TextInput
            style={[styles.input, errors.email && { borderColor: 'red' }]}
            placeholder="exemplo@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          {errors.email && <Text style={styles.error}>{errors.email}</Text>}

          {/* Password */}
          <Text style={[styles.label, { marginTop: 14 }]}>Senha</Text>
          <View style={styles.passwordRow}>
            <TextInput
              style={[styles.input, { flex: 1 }, errors.password && { borderColor: 'red' }]}
              placeholder="••••••"
              secureTextEntry={obscure}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setObscure(!obscure)} style={styles.lockBtn}>
              <Text style={styles.lockIcon}>{obscure ? '🔒' : '🔓'}</Text>
            </TouchableOpacity>
          </View>
          {errors.password && <Text style={styles.error}>{errors.password}</Text>}

          {/* Botão */}
          <TouchableOpacity style={styles.signUpBtn} onPress={submit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.signUpText}>Inscrever</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Tens uma conta?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.linkText}> Entrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignUpScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', paddingHorizontal: 24 },
  headerContainer: { height: 140, justifyContent: 'center' },
  headerBlob: { position: 'absolute', width: 220, height: 140, borderBottomRightRadius: 120 },
  headerTitle: { color: '#FFF', fontSize: 28, fontWeight: '800', marginLeft: 28, marginTop: 36 },
  form: { marginTop: 20 },
  label: { color: kPrimaryDark, fontWeight: '700', letterSpacing: 1 },
  input: { borderWidth: 1.4, borderColor: kPrimaryDark, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginTop: 6 },
  passwordRow: { flexDirection: 'row', alignItems: 'center' },
  lockBtn: { marginLeft: 8 },
  lockIcon: { fontSize: 20 },
  signUpBtn: { backgroundColor: kPrimary, borderRadius: 12, height: 50, justifyContent: 'center', alignItems: 'center', marginTop: 22 },
  signUpText: { color: '#FFF', fontSize: 16, fontWeight: '700', textTransform: 'uppercase' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  footerText: { color: '#333', opacity: 0.7 },
  linkText: { color: kPrimaryDark, fontWeight: '600' },
  error: { color: 'red', fontSize: 13, marginTop: 4 },
});
