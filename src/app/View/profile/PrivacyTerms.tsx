import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function PrivacyTerms() {
  const navigation = useNavigation<any>();

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacidade e Termos</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Conteúdo */}
      <Text style={styles.sectionTitle}>Política de Privacidade</Text>
      <Text style={styles.text}>
        Respeitamos sua privacidade. Os dados coletados são utilizados apenas para melhorar a
        experiência no aplicativo Reencontro. Nenhuma informação pessoal é compartilhada com
        terceiros sem seu consentimento.
      </Text>

      <Text style={styles.sectionTitle}>Termos de Uso</Text>
      <Text style={styles.text}>
        Ao usar o Reencontro, você concorda em utilizar o app de forma ética, respeitando os demais
        usuários e reportando apenas informações verídicas. O aplicativo não se responsabiliza por
        perdas ou danos decorrentes do uso incorreto.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginTop: 10, marginBottom: 6 },
  text: { color: '#333', fontSize: 14, lineHeight: 20, textAlign: 'justify' },
});
