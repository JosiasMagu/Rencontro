import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

const kPrimary = '#0A57CC';

export default function DocumentReturnedDetails() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { doc }: { doc: any } = route.params;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Detalhes da Devolução</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Card */}
      <View style={styles.card}>
        <Text style={styles.itemTitle}>
          <Ionicons name="document-text-outline" size={16} color={kPrimary} /> Tipo de Documento
        </Text>
        <Text style={styles.itemValue}>{doc.type}</Text>

        <Text style={styles.itemTitle}>
          <Ionicons name="person-outline" size={16} color="#007AFF" /> Nome
        </Text>
        <Text style={styles.itemValue}>{doc.ownerName}</Text>

        <Text style={styles.itemTitle}>
          <Ionicons name="business-outline" size={16} color={kPrimary} /> Local de Entrega
        </Text>
        <Text style={styles.itemValue}>{doc.location || '—'}</Text>

        <Text style={styles.itemTitle}>
          <Ionicons name="calendar-outline" size={16} color="#E74C3C" /> Data e Hora da Entrega
        </Text>
        <Text style={styles.itemValue}>
          {doc.returnedAt
            ? new Date(doc.returnedAt).toLocaleString('pt-PT')
            : '—'}
        </Text>

        <Text style={styles.itemTitle}>
          <Ionicons name="pin-outline" size={16} color="red" /> Endereço do Levantamento
        </Text>
        <Text style={styles.itemValue}>{doc.address || '—'}</Text>

        <Text style={styles.itemTitle}>
          <Ionicons name="pricetag-outline" size={16} color="#C0392B" /> Código de Referência
        </Text>
        <Text style={styles.itemValue}>{doc.refCode || '—'}</Text>
      </View>
    </View>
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
  title: { fontSize: 17, fontWeight: '600' },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  itemTitle: {
    fontWeight: '600',
    color: '#111',
    marginTop: 10,
    fontSize: 13,
  },
  itemValue: { color: '#555', fontSize: 13, marginTop: 2 },
});
