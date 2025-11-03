import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import useDocumentFoundConfirmController from '../../Controller/document/document_found_confirm_controller';
import * as Location from 'expo-location';
import { auth } from '../../../app/config/firebaseConfig';

const kPrimary = '#0A57CC';

export default function DocumentFoundConfirmView() {
  const c = useDocumentFoundConfirmController();

  // ✅ Confirmar e salvar com lógica de fallback e campos de quem encontrou
  const handleConfirm = async () => {
    try {
      c.setLoading(true);

      let latitude = c.selectedCoords?.latitude;
      let longitude = c.selectedCoords?.longitude;

      // 1️⃣ Se usuário não selecionou nada no mapa e nem digitou endereço, usa localização atual
      if (!latitude && !longitude && !c.address && !c.placeName) {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const userLoc = await Location.getCurrentPositionAsync({});
          latitude = userLoc.coords.latitude;
          longitude = userLoc.coords.longitude;
        } else {
          // 2️⃣ Caso não tenha permissão ou falhe, usa Beira padrão
          latitude = -19.8369;
          longitude = 34.8389;
        }
      }

      // 🔹 Usuário atual (quem está entregando o documento)
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Erro', 'Sessão expirada. Faça login novamente.');
        return;
      }

      // 3️⃣ Monta o payload final para salvar no Firestore
      const payload = {
        placeName: c.placeName || 'Local não especificado',
        address: c.address || 'Endereço não informado',
        policePost: c.selectedPolicePost || '',
        latitude,
        longitude,
        date: c.date?.toISOString() || new Date().toISOString(),
        refCode: c.refCode,
        foundById: user.uid, // ✅ quem encontrou
        foundByName: user.displayName || 'Usuário', // ✅ nome do encontrador
      };

      await c.confirm(payload);
    } catch (err) {
      console.error('Erro ao confirmar entrega:', err);
      Alert.alert('Erro', 'Não foi possível salvar a entrega.');
    } finally {
      c.setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={c.goBack}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Onde você entregou?</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Nome Local */}
      <Text style={styles.label}>Nome do Local/Autoridade</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Delegacia de Polícia"
        value={c.placeName}
        onChangeText={c.setPlaceName}
      />

      {/* Endereço */}
      <Text style={[styles.label, { marginTop: 18 }]}>Endereço do Local (Opcional)</Text>
      <TextInput
        style={styles.textArea}
        placeholder="Ex: Rua Principal nº 45, Bairro Central"
        value={c.address}
        onChangeText={c.setAddress}
        multiline
      />

      {/* Mapa */}
      <Text style={[styles.label, { marginTop: 18 }]}>Localização no Mapa (Opcional)</Text>
      <TouchableOpacity style={styles.option} onPress={c.openPoliceMap}>
        <Ionicons name="location-outline" size={20} color={kPrimary} />
        <Text style={styles.optionText}>
          {c.selectedPolicePost || 'Selecionar um posto policial próximo'}
        </Text>
      </TouchableOpacity>

      {/* Data e hora */}
      <Text style={[styles.label, { marginTop: 18 }]}>Data e Hora da Entrega</Text>
      <TouchableOpacity style={styles.option} onPress={c.openDatePicker}>
        <Ionicons name="calendar-outline" size={20} color={kPrimary} />
        <Text style={styles.optionText}>
          {c.date
            ? c.date.toLocaleString('pt-PT', {
                dateStyle: 'short',
                timeStyle: 'short',
              })
            : 'Selecionar'}
        </Text>
      </TouchableOpacity>

      {/* Picker de data/hora */}
      {c.showDatePicker && (
        <DateTimePicker
          value={c.date || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          maximumDate={new Date()}
          onChange={c.handleDateChange}
        />
      )}

      {c.showTimePicker && (
        <DateTimePicker
          value={c.date || new Date()}
          mode="time"
          is24Hour
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={c.handleTimeChange}
        />
      )}

      {/* Código */}
      <Text style={[styles.label, { marginTop: 18 }]}>Código de Referência</Text>
      <View style={styles.codeBox}>
        <TextInput value={c.refCode} style={styles.codeText} editable={false} />
        <Ionicons name="lock-closed-outline" size={20} color="#888" />
      </View>
      <Text style={styles.warnText}>⚠️ Guarde este código para futuras consultas.</Text>

      {/* Botão */}
      <TouchableOpacity
        style={[styles.button, c.loading && { opacity: 0.6 }]}
        onPress={handleConfirm}
        disabled={c.loading}
      >
        {c.loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Confirmar</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA', paddingHorizontal: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  label: { fontWeight: '600', color: '#333' },
  input: {
    borderWidth: 1.4,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFF',
  },
  textArea: {
    borderWidth: 1.4,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 60,
    backgroundColor: '#FFF',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.4,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFF',
  },
  optionText: { marginLeft: 8, color: '#333' },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.4,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFF',
  },
  codeText: { fontWeight: 'bold', color: '#0A57CC', fontSize: 16 },
  warnText: { color: 'red', marginTop: 4, fontSize: 12 },
  button: {
    backgroundColor: kPrimary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
