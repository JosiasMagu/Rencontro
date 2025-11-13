import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import DropDownPicker from 'react-native-dropdown-picker';
import useDocumentLostController from '../../Controller/document/document_lost_controller';

const kPrimary = '#0A57CC';

export default function DocumentLostView() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { existingData, onSave } = route.params || {}; // 🔹 Novo

  const c = useDocumentLostController(navigation);

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([
    { label: 'Bilhete de Identidade', value: 'BI' },
    { label: 'Carta de Condução', value: 'CARTA_CONDUCAO' },
    { label: 'Cartão Bancário', value: 'CARTAO_BANCARIO' },
  ]);

  // 🔹 Preenche automaticamente se estiver em modo de edição
  useEffect(() => {
    if (existingData) {
      c.setType(existingData.type);
      c.setOwnerName(existingData.ownerName || '');
      c.setDocNumber(existingData.docNumber || '');
      c.setLocation(existingData.location || '');
    }
  }, [existingData]);

  // 🔹 Label dinâmica
  const numberLabel =
    c.type === 'CARTAO_BANCARIO'
      ? 'Número do Cartão'
      : c.type === 'BI' || c.type === 'CARTA_CONDUCAO'
      ? 'Número de Identificação'
      : 'Sufixo/Hash do Número';

  // 🔹 Ação ao clicar no botão
  const handleSubmit = async () => {
    if (existingData && onSave) {
      // Modo edição
      const updatedData = {
        type: c.type,
        ownerName: c.ownerName,
        docNumber: c.docNumber,
        location: c.location,
      };
      onSave(updatedData);
      navigation.goBack();
    } else {
      // Modo criação normal
      c.submit();
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {existingData ? 'Editar Report de Documento Perdido' : 'Perdi um Documento'}
          </Text>
          <View style={{ width: 22 }} />
        </View>

        {/* Formulário */}
        <View style={styles.form}>
          {/* Tipo */}
          <Text style={styles.label}>Tipo de Documento</Text>
          <DropDownPicker
            open={open}
            value={c.type ?? null}
            items={items}
            setOpen={setOpen}
            setValue={c.setType}
            setItems={setItems}
            placeholder="Selecione o tipo de documento"
            style={styles.dropdown}
            dropDownContainerStyle={styles.dropdownList}
            listMode="SCROLLVIEW"   // ✅ AQUI É A CORREÇÃO
            zIndex={1000}
          />

          {/* Nome */}
          <Text style={[styles.label, { marginTop: 20 }]}>
            Nome Completo no Documento
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Insira o nome completo"
            value={c.ownerName}
            onChangeText={c.setOwnerName}
          />
          <Text style={styles.helpText}>
            Usamos isso só para identificar o dono — mostramos de forma mascarada.
          </Text>

          {/* Número */}
          <Text style={[styles.label, { marginTop: 18 }]}>{numberLabel}</Text>
          <TextInput
            style={styles.input}
            placeholder={
              c.type === 'CARTAO_BANCARIO'
                ? 'Ex: 1234567890123456'
                : 'Ex: 123456789012A'
            }
            value={c.docNumber}
            onChangeText={c.setDocNumber}
            keyboardType="default"
            autoCapitalize="characters"
            maxLength={c.type === 'CARTAO_BANCARIO' ? 16 : 13}
          />

          {/* Local */}
          <Text style={[styles.label, { marginTop: 18 }]}>
            Onde você pode ter perdido? (Opcional)
          </Text>
          <View style={styles.textAreaContainer}>
            <Ionicons name="location-outline" size={18} color="#999" />
            <TextInput
              style={styles.textArea}
              placeholder="Ex: Mercado X, caminho para o trabalho, etc."
              multiline
              value={c.location}
              onChangeText={c.setLocation}
            />
          </View>

          {/* Botão */}
          <TouchableOpacity
            style={styles.button}
            onPress={handleSubmit}
            disabled={c.loading}
          >
            {c.loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>
                {existingData ? 'Salvar Alterações' : 'Registrar Ocorrência'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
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
  form: { marginTop: 10 },
  label: { fontWeight: '600', color: '#333' },
  dropdown: { borderColor: '#ccc', marginTop: 6, borderRadius: 8 },
  dropdownList: { borderColor: '#ccc' },
  input: {
    borderWidth: 1.4,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 6,
    backgroundColor: '#FFF',
  },
  helpText: { color: '#777', fontSize: 12, marginTop: 4 },
  textAreaContainer: {
    borderWidth: 1.4,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 6,
    backgroundColor: '#FFF',
  },
  textArea: { flex: 1, minHeight: 60, textAlignVertical: 'top' },
  button: {
    backgroundColor: kPrimary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
