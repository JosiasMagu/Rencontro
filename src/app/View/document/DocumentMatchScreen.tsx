// src/app/View/document/DocumentMatchScreen.tsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

const kPrimary = '#0A57CC';
const kGreen = '#2ECC71';
const kRed = '#E74C3C';

export default function DocumentMatchScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { doc, matches }: { doc: any; matches: any[] } = route.params;

  const maskName = (name?: string) => {
    if (!name) return '';
    const parts = name.trim().split(/\s+/);
    if (parts.length <= 2) return name;
    return `${parts[0]} ***** ${parts[parts.length - 1]}`;
  };

  const maskNumber = (num?: string, type?: string) => {
    if (!num) return '—';
    const clean = num.trim();
    const last4 = clean.slice(-4);
    const lastChar = clean[clean.length - 1];
    if (type === 'BI' || type === 'CARTA_CONDUCAO') {
      return `**....${clean.slice(-4, -1)}${lastChar}`;
    }
    return `**....${last4}`;
  };

  const readableType =
    doc.type === 'CARTA_CONDUCAO'
      ? 'Carta de Condução'
      : doc.type === 'CARTAO_BANCARIO'
      ? 'Cartão Bancário'
      : 'Bilhete de Identidade';

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Possíveis Matches</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Documento Perdido */}
      <View style={[styles.card, { borderLeftColor: kRed, borderLeftWidth: 3 }]}>
        <Text style={styles.lostLabel}>Documento Perdido</Text>
        <Text style={styles.name}>{maskName(doc.ownerName)}</Text>
        <Text style={styles.number}>Final: {maskNumber(doc.docNumber, doc.type)}</Text>
      </View>

      {/* Matches */}
      {matches.map((m, index) => (
        <View key={index} style={styles.matchCard}>
          <View style={styles.matchHeader}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Match Provável</Text>
            </View>
            <Text style={styles.docType}>
              {m.type === 'CARTA_CONDUCAO'
                ? 'Carta de Condução'
                : m.type === 'CARTAO_BANCARIO'
                ? 'Cartão Bancário'
                : 'Bilhete de Identidade'}
            </Text>
          </View>

          <View style={styles.bodyRow}>
            <View style={styles.iconBox}>
              <Ionicons name="document-text-outline" size={26} color={kPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{maskName(m.ownerName)}</Text>
              <Text style={styles.number}>
                Final: {maskNumber(m.docNumber, m.type)}
              </Text>
              <Text style={styles.date}>
                Reportado em{' '}
                {m.createdAt?.toDate
                  ? new Date(m.createdAt.toDate()).toLocaleDateString('pt-PT')
                  : '—'}
              </Text>
            </View>

            {/* ✅ Botão Ver Detalhes sem seta */}
            <TouchableOpacity
              style={styles.detailsButton}
              onPress={() =>
                navigation.navigate('DocumentDetails', { doc: m, fromMatch: true })
              }
            >
              <Text style={styles.detailsText}>Ver Detalhes</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {matches.length === 0 && (
        <Text style={styles.emptyText}>Nenhum match provável encontrado.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerTitle: { fontSize: 17, fontWeight: '600', color: '#111' },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  lostLabel: { color: kRed, fontWeight: '700', fontSize: 13, marginBottom: 4 },
  name: { fontWeight: '700', color: '#111', fontSize: 14 },
  number: { color: '#555', fontSize: 12, marginTop: 2 },
  date: { color: '#999', fontSize: 12, marginTop: 2 },
  matchCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  matchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  badge: {
    backgroundColor: '#E8F8EF',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: { color: kGreen, fontWeight: '700', fontSize: 11 },
  docType: { color: kPrimary, fontWeight: '600', fontSize: 13 },
  bodyRow: { flexDirection: 'row', alignItems: 'center' },
  iconBox: {
    width: 38,
    height: 38,
    backgroundColor: '#E8F0FF',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  detailsButton: { alignItems: 'center', justifyContent: 'center' },
  detailsText: { color: kPrimary, fontWeight: '600', fontSize: 13 },
  emptyText: { textAlign: 'center', color: '#777', marginTop: 22, fontSize: 13 },
});
