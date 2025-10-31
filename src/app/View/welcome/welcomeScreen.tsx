// src/views/welcome/WelcomeView.tsx
import React, { useMemo, useRef } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
  StyleSheet,
  Platform,
  Animated,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/appNavigation';
import { WelcomeController } from '../../Controller/welcome/welcome_controller';
import logo from '../../../assets/logo.png';

type Nav = StackNavigationProp<RootStackParamList, 'Welcome'>;

const C = {
  bg: '#F6F8FB',
  brand: '#2563EB',
  brandDark: '#1E40AF',
  text: '#0F172A',
  muted: '#64748B',
  stroke: '#E2E8F0',
  white: '#FFFFFF',
};

/* ====== NOVOS BOTÕES (somente esta parte mudou) ====== */
function ButtonPrimary({
  children,
  onPress,
}: {
  children: React.ReactNode;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const go = (to: number) =>
    Animated.timing(scale, { toValue: to, duration: 110, useNativeDriver: true }).start();

  return (
    <View
      style={{
        width: '100%',
        height: 56,
        borderRadius: 999,
        backgroundColor: C.brand, // cor fixa visível no Android
        overflow: 'hidden',
      }}
    >
      <Pressable
        onPressIn={() => go(0.98)}
        onPressOut={() => go(1)}
        onPress={onPress}
        android_ripple={{ color: 'rgba(255,255,255,0.15)', foreground: true }}
        style={{ flex: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center' }}
        accessibilityRole="button"
        accessibilityLabel="Entrar"
      >
        <Animated.Text
          style={{
            transform: [{ scale }],
            color: C.white,
            fontSize: 16,
            fontWeight: '800',
            letterSpacing: 0.2,
            textAlign: 'center',
          }}
        >
          {children}
        </Animated.Text>
      </Pressable>
    </View>
  );
}

function ButtonSecondary({
  children,
  onPress,
}: {
  children: React.ReactNode;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const go = (to: number) =>
    Animated.timing(scale, { toValue: to, duration: 110, useNativeDriver: true }).start();

  return (
    <View
      style={{
        width: '100%',
        height: 54,
        borderRadius: 999,
        backgroundColor: 'transparent',
        borderWidth: 2,                 // borda forte no Android
        borderColor: '#D0D7E2',
        overflow: 'hidden',
      }}
    >
      <Pressable
        onPressIn={() => go(0.98)}
        onPressOut={() => go(1)}
        onPress={onPress}
        android_ripple={{ color: 'rgba(15,23,42,0.08)', foreground: true }}
        style={{ flex: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center' }}
        accessibilityRole="button"
        accessibilityLabel="Inscrever"
      >
        <Animated.Text
          style={{
            transform: [{ scale }],
            color: C.text,
            fontSize: 15.5,
            fontWeight: '800',
            letterSpacing: 0.2,
            textAlign: 'center',
          }}
        >
          {children}
        </Animated.Text>
      </Pressable>
    </View>
  );
}
/* ====== FIM DOS BOTÕES ====== */

export default function WelcomeView() {
  const navigation = useNavigation<Nav>();
  const controller = new WelcomeController();
  const { width, height } = useWindowDimensions();

  const cardW = useMemo(() => Math.min(Math.max(width * 0.92, 320), 480), [width]);
  const cardMinH = useMemo(() => {
    const h = height - (Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0);
    return Math.min(600, Math.max(440, h * 0.60));
  }, [height]);

  return (
    <SafeAreaView
      style={[
        styles.screen,
        { backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0 },
      ]}
    >
      <StatusBar barStyle="dark-content" />

      {/* fundo decorativo compatível */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View style={[styles.blob, { backgroundColor: '#CFD8FF', width: 520, height: 520, top: -160, left: -140 }]} />
        <View style={[styles.blob, { backgroundColor: '#CFFAEA', width: 420, height: 420, bottom: -140, right: -120 }]} />
      </View>

      <View style={styles.center}>
        <View style={[styles.card, { width: cardW, minHeight: cardMinH }]}>
          {/* marca */}
          <View style={styles.brandBlock} accessibilityLabel="Marca Reencontro">
            <View style={styles.logoWrap}>
              <Image source={logo} resizeMode="contain" style={styles.logo} />
            </View>
            <Text style={styles.title}>REENCONTRO</Text>
            <Text style={styles.subtitle}>Perdeu, Encontre</Text>
          </View>

          {/* ações (somente aqui mudou a implementação dos botões) */}
          <View style={styles.actions}>
            <ButtonPrimary onPress={() => controller.onEntrar(navigation)}>Entrar</ButtonPrimary>
            <View style={{ height: 12 }} />
            <ButtonSecondary onPress={() => controller.onInscrever(navigation)}>Inscrever</ButtonSecondary>
          </View>

          <View style={styles.footerNote}>
            <Text style={styles.noteText}>
              Ao continuar você concorda com os Termos e a Política de Privacidade.
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const shadowCard =
  Platform.OS === 'android'
    ? { elevation: 8 }
    : { shadowColor: '#000', shadowOpacity: 0.10, shadowRadius: 24, shadowOffset: { width: 0, height: 12 } };

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  blob: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.40,
  },

  card: {
    backgroundColor: C.white,
    borderRadius: 28,
    paddingHorizontal: 28,
    paddingVertical: 28,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.stroke,
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
    ...shadowCard,
  },

  brandBlock: { alignItems: 'center', marginTop: 4 },
  logoWrap: {
    width: 128,
    height: 128,
    borderRadius: 999,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    ...Platform.select({ android: { elevation: 1 } }),
  },
  logo: { width: 108, height: 108 },

  title: {
    marginTop: 2,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 2,
    color: C.text,
    textAlign: 'center',
  },
  subtitle: { marginTop: 4, fontSize: 15, color: C.muted, textAlign: 'center' },

  actions: { width: '100%', marginTop: 18, alignItems: 'center' },

  footerNote: { width: '100%', alignItems: 'center', marginTop: 18 },
  noteText: { fontSize: 12, color: C.muted, textAlign: 'center', lineHeight: 16 },
});
