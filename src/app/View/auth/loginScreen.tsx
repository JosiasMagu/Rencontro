import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RootStackParamList } from '../../navigation/appNavigation';
import useLoginController from '../../Controller/auth/LoginController';

const kPrimary = '#0A57CC';
const kPrimaryDark = '#083D8F';

type NavigationProps = StackNavigationProp<RootStackParamList, 'Login'>;

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProps>();
  const c = useLoginController(navigation);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <LinearGradient colors={[kPrimary, kPrimaryDark]} style={styles.headerBlob} />
        <Text style={styles.headerTitle}>Login</Text>
      </View>

      <View style={{ height: 150 }} />

      {/* Form */}
      <View style={styles.form}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="hello@reallygreatsite.com"
          value={c.email}
          onChangeText={c.setEmail}
          keyboardType="email-address"
        />

        <Text style={[styles.label, { marginTop: 18 }]}>Password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="••••••"
            secureTextEntry={c.obscure}
            value={c.password}
            onChangeText={c.setPassword}
          />
          <TouchableOpacity onPress={c.toggleObscure} style={styles.lockBtn}>
            <Text style={styles.lockIcon}>{c.obscure ? '🔒' : '🔓'}</Text>
          </TouchableOpacity>
        </View>

        {/* Mensagem de erro */}
        {c.error && <Text style={styles.errorText}>{c.error}</Text>}

        <TouchableOpacity style={styles.loginBtn} onPress={c.submit} disabled={c.loading}>
          {c.loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginText}>login</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('SignUp')}
          style={{ alignSelf: 'center', marginTop: 12 }}
        >
          <Text style={styles.linkText}>Não tens conta? Criar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingHorizontal: 24,
  },
  headerContainer: {
    height: 140,
    justifyContent: 'center',
  },
  headerBlob: {
    position: 'absolute',
    width: 220,
    height: 140,
    borderBottomRightRadius: 120,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '800',
    marginLeft: 28,
    marginTop: 36,
  },
  form: {
    marginTop: 20,
  },
  label: {
    color: kPrimaryDark,
    fontWeight: '700',
    letterSpacing: 1,
  },
  input: {
    borderWidth: 1.4,
    borderColor: kPrimaryDark,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 6,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lockBtn: {
    marginLeft: 8,
  },
  lockIcon: {
    fontSize: 20,
  },
  loginBtn: {
    backgroundColor: kPrimary,
    borderRadius: 12,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  loginText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  linkText: {
    color: kPrimaryDark,
    fontWeight: '600',
  },
  errorText: {
    color: '#E74C3C',
    fontWeight: '600',
    marginTop: 10,
    textAlign: 'center',
  },
});
