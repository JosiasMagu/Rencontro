import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import MapView, { Marker } from 'react-native-maps';
import DocumentController from '../../Controller/document/document_controller';

const kPrimary = '#0A57CC';
const kGreen = '#2ECC71';
const kRed = '#E74C3C';

export default function DocumentDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { doc: documentData, fromMyReports, fromMatch }: { doc: any; fromMyReports?: boolean; fromMatch?: boolean } =
    route.params;

  const [docState, setDocState] = useState(documentData);
  const [matchesCount, setMatchesCount] = useState(0);
  const [editedOnce, setEditedOnce] = useState(documentData?.editedOnce || false);

  const controller = new DocumentController();

  useEffect(() => {
    if (docState.status === 'PERDIDO') {
      controller
        .fetchPossibleMatches(docState)
        .then((list: any[]) => setMatchesCount(list.length))
        .catch((err: any) => console.error('[Details] match fetch error:', err));
    }
  }, [docState]);

  const goBack = () => navigation.goBack();

  const openMatches = async () => {
    const list = await controller.fetchPossibleMatches(docState);
    navigation.navigate('DocumentMatchScreen', { doc: docState, matches: list });
  };

  const handleEditReport = () => {
    if (editedOnce) {
      Alert.alert('Edição Bloqueada', 'Você já editou este report anteriormente.');
      return;
    }

    Alert.alert(
      'Editar Report',
      'Você só poderá editar uma vez este report. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sim, Editar',
          onPress: () => {
            navigation.navigate('DocumentLostReport', {
              existingData: docState,
              onSave: async (updatedData: any) => {
                const ok = await controller.updateDocument('lost_documents', docState.id, {
                  ...updatedData,
                  editedOnce: true,
                });
                if (ok) {
                  setDocState((prev: any) => ({ ...prev, ...updatedData, editedOnce: true }));
                  setEditedOnce(true);
                  Alert.alert('Sucesso', 'Report atualizado com sucesso.');
                } else {
                  Alert.alert('Erro', 'Falha ao atualizar o report.');
                }
              },
            });
          },
        },
      ]
    );
  };

  const handleCloseReport = () => {
    if (docState.status === 'PERDIDO') {
      Alert.alert('Fechar Report', 'Escolha uma opção:', [
        {
          text: 'Documento Encontrado',
          onPress: async () => {
            const ok = await controller.moveToReturned(docState);
            if (ok) {
              Alert.alert('Sucesso', 'Documento marcado como devolvido.');
              navigation.goBack();
            } else {
              Alert.alert('Erro', 'Não foi possível atualizar o report.');
            }
          },
        },
        {
          text: 'Apagar Report',
          style: 'destructive',
          onPress: async () => {
            const ok = await controller.deleteDocument('lost_documents', docState.id);
            if (ok) {
              Alert.alert('Apagado', 'Report removido com sucesso.');
              navigation.goBack();
            } else {
              Alert.alert('Erro', 'Falha ao apagar o report.');
            }
          },
        },
        { text: 'Cancelar', style: 'cancel' },
      ]);
    } else if (docState.status === 'ENCONTRADO') {
      Alert.alert('Apagar Report', 'Tem certeza que deseja apagar este report?', [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sim, Apagar',
          style: 'destructive',
          onPress: async () => {
            const ok = await controller.deleteDocument('found_documents', docState.id);
            if (ok) {
              Alert.alert('Sucesso', 'Report apagado com sucesso.');
              navigation.goBack();
            } else {
              Alert.alert('Erro', 'Não foi possível apagar o report.');
            }
          },
        },
      ]);
    }
  };

  const maskName = (name?: string) => {
    if (!name) return '';
    const parts = name.trim().split(/\s+/);
    if (parts.length <= 2) return name;
    return `${parts[0]} **** ${parts[parts.length - 1]}`;
  };

  const maskNumber = (num?: string, type?: string) => {
    if (!num) return '—';
    const clean = num.trim();
    const last = clean.slice(-4);
    const lastChar = clean[clean.length - 1];
    if (type === 'BI' || type === 'CARTA_CONDUCAO') {
      return `**....${clean.slice(-4, -1)}${lastChar}`;
    }
    return `**....${last}`;
  };

  const handleConfirmClick = () => {
    navigation.navigate('DocumentPickup', { docData: docState });
  };

  // ✅ Calcula posição do mapa dinamicamente
  const getMapRegion = () => {
    if (docState.latitude && docState.longitude) {
      return {
        latitude: docState.latitude,
        longitude: docState.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    } else if (docState.address || docState.location) {
      // Endereço textual — ainda sem coordenadas (mantém padrão de Beira)
      return {
        latitude: -19.8369,
        longitude: 34.8389,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    } else {
      // Sem nada informado — Beira padrão
      return {
        latitude: -19.8369,
        longitude: 34.8389,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 60 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Detalhes do Report</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* CARD PRINCIPAL */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text
            style={[
              styles.statusText,
              { color: docState.status === 'PERDIDO' ? kRed : kPrimary },
            ]}
          >
            {docState.status}
          </Text>

          <View style={styles.cameraBox}>
            <Ionicons name="camera-outline" size={22} color="#555" />
          </View>
        </View>

        <View style={styles.row}>
          <Ionicons name="id-card-outline" size={18} color="#555" style={styles.icon} />
          <View style={styles.rowText}>
            <Text style={styles.label}>Tipo de Documento</Text>
            <Text style={styles.value}>
              {docState.type === 'CARTA_CONDUCAO'
                ? 'Carta de Condução'
                : docState.type === 'CARTAO_BANCARIO'
                ? 'Cartão Bancário'
                : 'Bilhete de Identidade'}
            </Text>
          </View>
        </View>
        <View style={styles.divider} />

        <View style={styles.row}>
          <Ionicons name="person-outline" size={18} color="#555" style={styles.icon} />
          <View style={styles.rowText}>
            <Text style={styles.label}>Nome</Text>
            <Text style={styles.value}>{maskName(docState.ownerName)}</Text>
          </View>
        </View>
        <View style={styles.divider} />

        <View style={styles.row}>
          <Ionicons name="barcode-outline" size={18} color="#555" style={styles.icon} />
          <View style={styles.rowText}>
            <Text style={styles.label}>Número (Final)</Text>
            <Text style={styles.value}>{maskNumber(docState.docNumber, docState.type)}</Text>
          </View>
        </View>
      </View>

      {/* LOCAL OU ENTREGA */}
      {docState.status === 'PERDIDO' ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Local Provável da Perda</Text>

          <View style={styles.mapBox}>
            <Ionicons name="map-outline" size={40} color={kPrimary} />
            <Ionicons
              name="location-outline"
              size={20}
              color="#E74C3C"
              style={{ position: 'absolute', top: 10, right: 10 }}
            />
          </View>

          <Text style={styles.locationText}>{docState.location || 'Sem local informado'}</Text>

          <TouchableOpacity
            style={[styles.matchButton, { opacity: matchesCount === 0 ? 0.5 : 1 }]}
            onPress={openMatches}
            disabled={matchesCount === 0}
          >
            <Ionicons name="search-outline" size={18} color="#FFF" />
            <Text style={styles.matchText}>
              Ver Possíveis Matches ({matchesCount})
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Ponto de Entrega</Text>

          <View style={styles.row}>
            <Ionicons name="business-outline" size={18} color="#555" style={styles.icon} />
            <View style={styles.rowText}>
              <Text style={styles.label}>Local</Text>
              <Text style={styles.value}>{docState.location || '—'}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Ionicons name="home-outline" size={18} color="#555" style={styles.icon} />
            <View style={styles.rowText}>
              <Text style={styles.label}>Endereço</Text>
              <Text style={styles.value}>{docState.address || '—'}</Text>
            </View>
          </View>

          {/* 🗺️ Mapa dinâmico */}
          <View style={styles.mapBox}>
            <MapView style={{ width: '100%', height: '100%' }} initialRegion={getMapRegion()} provider="google">
              <Marker
                coordinate={{
                  latitude: getMapRegion().latitude,
                  longitude: getMapRegion().longitude,
                }}
                title={docState.location || 'Ponto de Entrega'}
                pinColor={kPrimary}
              />
            </MapView>
          </View>

          {/* 🕓 Data e Referência */}
          <View style={styles.row}>
            <Ionicons name="calendar-outline" size={18} color="#555" style={styles.icon} />
            <View style={styles.rowText}>
              <Text style={styles.label}>Data/Hora</Text>
              <Text style={styles.value}>
                {docState.createdAt?.toDate
                  ? new Date(docState.createdAt.toDate()).toLocaleString('pt-PT')
                  : '—'}
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <Ionicons name="barcode-outline" size={18} color="#555" style={styles.icon} />
            <View style={styles.rowText}>
              <Text style={styles.label}>Código de Referência</Text>
              <Text style={styles.value}>{docState.refCode || '—'}</Text>
            </View>
          </View>
        </View>
      )}

      {/* BOTÕES DINÂMICOS */}
      {fromMyReports && (
        <View style={{ marginTop: 20 }}>
          {docState.status === 'PERDIDO' && (
            <>
              <TouchableOpacity
                style={[styles.actionButton, editedOnce && { opacity: 0.5 }]}
                disabled={editedOnce}
                onPress={handleEditReport}
              >
                <Ionicons name="create-outline" size={18} color={kPrimary} />
                <Text style={[styles.actionText, { color: kPrimary }]}>Editar Report</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, { borderColor: kRed, marginTop: 10 }]}
                onPress={handleCloseReport}
              >
                <Ionicons name="close-circle-outline" size={18} color={kRed} />
                <Text style={[styles.actionText, { color: kRed }]}>Fechar Report</Text>
              </TouchableOpacity>
            </>
          )}

          {docState.status === 'ENCONTRADO' && (
            <>
              <TouchableOpacity
                style={[styles.actionButton]}
                onPress={handleEditReport}
              >
                <Ionicons name="create-outline" size={18} color={kPrimary} />
                <Text style={[styles.actionText, { color: kPrimary }]}>Editar Report</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, { borderColor: kRed, marginTop: 10 }]}
                onPress={handleCloseReport}
              >
                <Ionicons name="trash-outline" size={18} color={kRed} />
                <Text style={[styles.actionText, { color: kRed }]}>Fechar Report</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      {/* ✅ Botão CONFIRMO */}
      {fromMatch && (
        <TouchableOpacity
          style={styles.confirmButton}
          onPress={handleConfirmClick}
        >
          <Ionicons name="checkmark-circle-outline" size={18} color="#FFF" />
          <Text style={styles.confirmText}>CONFIRMO</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA', padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  title: { fontSize: 18, fontWeight: '600', color: '#111' },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginVertical: 8, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cameraBox: { backgroundColor: '#F5F5F5', borderRadius: 10, padding: 6 },
  statusText: { fontWeight: '700', fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
  icon: { marginRight: 10 },
  rowText: { flex: 1 },
  label: { color: '#666', fontSize: 12 },
  value: { fontWeight: '600', color: '#111', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 6 },
  sectionTitle: { fontWeight: '700', fontSize: 14, marginBottom: 8 },
  mapBox: { height: 160, backgroundColor: '#E8F0FF', borderRadius: 10, overflow: 'hidden', marginVertical: 8 },
  locationText: { color: '#444', fontSize: 13 },
  matchButton: { backgroundColor: kPrimary, borderRadius: 10, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 12, gap: 6 },
  matchText: { color: '#FFF', fontWeight: '700' },
  actionButton: { borderWidth: 1, borderColor: kPrimary, borderRadius: 10, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  actionText: { fontWeight: '700', fontSize: 15 },
  confirmButton: { backgroundColor: kGreen, borderRadius: 10, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', marginTop: 20, flexDirection: 'row', gap: 8 },
  confirmText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});
