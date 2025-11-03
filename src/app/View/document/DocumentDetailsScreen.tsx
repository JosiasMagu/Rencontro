import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import MapView, { Marker } from 'react-native-maps';
import DocumentController from '../../Controller/document/document_controller';

const kPrimary = '#0A57CC';
const kGreen = '#2ECC71';
const kRed = '#E74C3C';

type RouteParams = {
  doc: any;
  fromMyReports?: boolean;
  fromMatch?: boolean;
};

export default function DocumentDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { doc: documentData, fromMyReports, fromMatch }: RouteParams = route.params;

  const [docState, setDocState] = useState<any>(documentData);
  const [matchesCount, setMatchesCount] = useState(0);
  const [editedOnce, setEditedOnce] = useState<boolean>(!!documentData?.editedOnce);

  // Modais
  const [showCloseModal, setShowCloseModal] = useState(false);   // fechar/apagar (PERDIDO)
  const [showDeleteModal, setShowDeleteModal] = useState(false); // confirmar apagar (ENCONTRADO)
  const [showEditModal, setShowEditModal] = useState(false);     // confirmar editar (PERDIDO)

  const controller = new DocumentController();

  // ==== Matches apenas para PERDIDO ====
  useEffect(() => {
    const loadMatches = async () => {
      try {
        if ((docState?.status || '').toUpperCase() === 'PERDIDO') {
          const normalizedDoc = {
            ...docState,
            ownerName: docState?.ownerName?.trim()?.toLowerCase(),
            type: docState?.type?.trim()?.toUpperCase(),
          };
          const list = await controller.fetchPossibleMatches(normalizedDoc);
          setMatchesCount(list?.length || 0);
        } else {
          setMatchesCount(0);
        }
      } catch {
        setMatchesCount(0);
      }
    };
    loadMatches();
  }, [docState]);

  const goBack = () => navigation.goBack();

  const openMatches = async () => {
    const normalizedDoc = {
      ...docState,
      ownerName: docState?.ownerName?.trim()?.toLowerCase(),
      type: docState?.type?.trim()?.toUpperCase(),
    };
    const list = await controller.fetchPossibleMatches(normalizedDoc);
    if (!list || list.length === 0) return;
    navigation.navigate('DocumentMatchScreen', { doc: docState, matches: list });
  };

  // === Editar (agora também para ENCONTRADO) ===
  const handleEditReport = () => {
    // PERDIDO → respeita "editedOnce" (só pode 1x)
    if (docState.status === 'PERDIDO') {
      if (editedOnce) return;
      setShowEditModal(true);
      return;
    }

    // ENCONTRADO → abre form de ENCONTRADOS direto, com dados
    if (docState.status === 'ENCONTRADO') {
      navigation.navigate('DocumentFound', {
        existingData: docState,
        onSave: async (updatedData: any) => {
          const ok = await controller.updateDocument('found_documents', docState.id, updatedData);
          if (ok) setDocState((prev: any) => ({ ...prev, ...updatedData }));
        },
      });
      return;
    }
  };

  // === Fechar / Apagar ===
  const handleCloseReport = () => {
    if (docState.status === 'PERDIDO') {
      setShowCloseModal(true);   // opções: documento encontrado | apagar | cancelar
    } else if (docState.status === 'ENCONTRADO') {
      setShowDeleteModal(true);  // confirmação simples para apagar
    }
  };

  // === Helpers UI ===
  const maskName = (name?: string) => {
    if (!name) return '';
    const parts = name.trim().split(/\s+/);
    if (parts.length <= 2) return name;
    return `${parts[0]} **** ${parts[parts.length - 1]}`;
  };

  const maskNumber = (num?: string, type?: string) => {
    if (!num) return '—';
    const clean = `${num}`.trim();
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

  // Mapa
  const getMapRegion = () => ({
    latitude: docState?.latitude || -19.8369,
    longitude: docState?.longitude || 34.8389,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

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
            <Text style={styles.matchText}>Ver Possíveis Matches ({matchesCount})</Text>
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

          <View style={styles.mapBox}>
            <MapView style={{ width: '100%', height: '100%' }} initialRegion={getMapRegion()}>
              <Marker coordinate={getMapRegion()} pinColor={kPrimary} />
            </MapView>
          </View>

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

      {/* BOTÕES DINÂMICOS (apenas Minhas Ocorrências) */}
      {fromMyReports && (
        <View style={{ marginTop: 20 }}>
          {/* Editar aparece para PERDIDO e ENCONTRADO. Para PERDIDO respeita editedOnce */}
          <TouchableOpacity
            style={[styles.actionButton, editedOnce && docState.status === 'PERDIDO' && { opacity: 0.5 }]}
            disabled={editedOnce && docState.status === 'PERDIDO'}
            onPress={handleEditReport}
          >
            <Ionicons name="create-outline" size={18} color={kPrimary} />
            <Text style={[styles.actionText, { color: kPrimary }]}>Editar Report</Text>
          </TouchableOpacity>

          {/* Fechar (PERDIDO) / Apagar (ENCONTRADO) */}
          <TouchableOpacity
            style={[styles.actionButton, { borderColor: kRed, marginTop: 10 }]}
            onPress={handleCloseReport}
          >
            <Ionicons name="close-circle-outline" size={18} color={kRed} />
            <Text style={[styles.actionText, { color: kRed }]}>
              {docState.status === 'PERDIDO' ? 'Fechar Report' : 'Apagar Report'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* CONFIRMAR DEVOLUÇÃO (fluxo de matches) */}
      {fromMatch && (
        <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmClick}>
          <Ionicons name="checkmark-circle-outline" size={18} color="#FFF" />
          <Text style={styles.confirmText}>CONFIRMO</Text>
        </TouchableOpacity>
      )}

      {/* MODAL FECHAR REPORT (PERDIDO) */}
      <Modal visible={showCloseModal} transparent animationType="fade" onRequestClose={() => setShowCloseModal(false)}>
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Ionicons name="alert-circle-outline" size={40} color={kPrimary} />
            <Text style={styles.modalTitle}>Fechar Report</Text>
            <Text style={styles.modalSubtitle}>Escolha uma opção:</Text>

            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: kGreen }]}
              onPress={async () => {
                setShowCloseModal(false);
                const ok = await controller.moveToReturned(docState);
                if (ok) navigation.goBack();
              }}
            >
              <Ionicons name="checkmark-circle" size={20} color="#FFF" />
              <Text style={styles.modalBtnText}>Documento Encontrado</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: kRed }]}
              onPress={async () => {
                setShowCloseModal(false);
                const ok = await controller.deleteDocument('lost_documents', docState.id);
                if (ok) navigation.goBack();
              }}
            >
              <Ionicons name="trash-outline" size={20} color="#FFF" />
              <Text style={styles.modalBtnText}>Apagar Report</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#EEE' }]} onPress={() => setShowCloseModal(false)}>
              <Ionicons name="close-circle-outline" size={20} color="#333" />
              <Text style={[styles.modalBtnText, { color: '#333' }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL CONFIRMAR APAGAR (ENCONTRADO) */}
      <Modal visible={showDeleteModal} transparent animationType="fade" onRequestClose={() => setShowDeleteModal(false)}>
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Ionicons name="trash-outline" size={40} color={kRed} />
            <Text style={styles.modalTitle}>Apagar Report</Text>
            <Text style={styles.modalSubtitle}>Tem certeza que deseja apagar este report?</Text>

            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: kRed }]}
              onPress={async () => {
                setShowDeleteModal(false);
                const ok = await controller.deleteDocument('found_documents', docState.id);
                if (ok) navigation.goBack();
              }}
            >
              <Ionicons name="checkmark-circle" size={20} color="#FFF" />
              <Text style={styles.modalBtnText}>Sim, Apagar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#EEE' }]} onPress={() => setShowDeleteModal(false)}>
              <Ionicons name="close-circle-outline" size={20} color="#333" />
              <Text style={[styles.modalBtnText, { color: '#333' }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL EDITAR (PERDIDO – confirma única edição) */}
      <Modal visible={showEditModal} transparent animationType="fade" onRequestClose={() => setShowEditModal(false)}>
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Ionicons name="create-outline" size={40} color={kPrimary} />
            <Text style={styles.modalTitle}>Editar Report</Text>
            <Text style={styles.modalSubtitle}>Você só poderá editar uma vez este report. Deseja continuar?</Text>

            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: kPrimary }]}
              onPress={() => {
                setShowEditModal(false);
                navigation.navigate('DocumentLost', {
                  existingData: docState,
                  onSave: async (updatedData: any) => {
                    const ok = await controller.updateDocument('lost_documents', docState.id, {
                      ...updatedData,
                      editedOnce: true,
                    });
                    if (ok) {
                      setDocState((prev: any) => ({ ...prev, ...updatedData, editedOnce: true }));
                      setEditedOnce(true);
                    }
                  },
                });
              }}
            >
              <Ionicons name="checkmark-circle" size={20} color="#FFF" />
              <Text style={styles.modalBtnText}>Sim, Editar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#EEE' }]} onPress={() => setShowEditModal(false)}>
              <Ionicons name="close-circle-outline" size={20} color="#333" />
              <Text style={[styles.modalBtnText, { color: '#333' }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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

  // Popups
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { width: '80%', backgroundColor: '#FFF', borderRadius: 16, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 10, elevation: 10 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: kPrimary, marginTop: 8 },
  modalSubtitle: { fontSize: 14, color: '#555', textAlign: 'center', marginVertical: 8 },
  modalButton: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 10, paddingVertical: 12, marginTop: 10 },
  modalBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15, marginLeft: 8 },
});
