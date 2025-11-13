import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DropDownPicker from 'react-native-dropdown-picker';
import { useNavigation, useRoute } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import useDocumentFoundController from '../../Controller/document/document_found_controller';

const kPrimary = '#0A57CC';

export default function DocumentFoundView() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { existingData, onSave } = route.params || {};

  const c = useDocumentFoundController();

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([
    { label: 'Bilhete de Identidade', value: 'BI' },
    { label: 'Carta de Condução', value: 'CARTA_CONDUCAO' },
    { label: 'Cartão Bancário', value: 'CARTAO_BANCARIO' },
  ]);

  // Preenche automaticamente para editar
  useEffect(() => {
    if (existingData) {
      c.setType(existingData.type);
      c.setOwnerName(existingData.ownerName || '');
      c.setDocNumber(existingData.docNumber || '');
      c.setLocation(existingData.location || '');
      if (existingData.image) c.setImage(existingData.image);
    }
  }, [existingData]);

  const numberLabel =
    c.type === 'CARTAO_BANCARIO'
      ? 'Número do Cartão'
      : c.type === 'BI' || c.type === 'CARTA_CONDUCAO'
      ? 'Número de Identificação'
      : 'Sufixo/Hash do Número';

  const handleSubmit = async () => {
    if (existingData && onSave) {
      const updatedData = {
        type: c.type,
        ownerName: c.ownerName,
        docNumber: c.docNumber,
        location: c.location,
        image: c.image,
      };
      onSave(updatedData);
      navigation.goBack();
    } else {
      c.submit();
    }
  };

  return (
    <KeyboardAwareScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      enableOnAndroid={true}
      extraScrollHeight={40}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {existingData
            ? 'Editar Report de Documento Encontrado'
            : 'Registrar Documento Encontrado'}
        </Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Tipo de Documento - Sobreposto sem empurrar */}
      <View style={{ zIndex: 3000 }}>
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
          listMode="SCROLLVIEW"
          zIndex={3000}
        />
      </View>

      {/* Restante do formulário */}
      <View style={{ marginTop: 20, zIndex: 1 }}>
        {/* Nome */}
        <Text style={styles.label}>Nome Completo no Documento</Text>
        <TextInput
          style={styles.input}
          placeholder="Insira o nome completo"
          value={c.ownerName}
          onChangeText={c.setOwnerName}
        />
        <Text style={styles.helpText}>
          Sua privacidade é importante. Esta informação será usada apenas para identificar o dono
          do documento.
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
          Local Aproximado Onde Encontrou (Opcional)
        </Text>
        <View style={styles.textAreaContainer}>
          <Ionicons name="location-outline" size={18} color="#999" />
          <TextInput
            style={styles.textArea}
            placeholder="Ex: Perto do café central"
            value={c.location}
            onChangeText={c.setLocation}
          />
        </View>

        {/* Foto */}
        <Text style={[styles.label, { marginTop: 18 }]}>Foto do Documento (Opcional)</Text>
        <TouchableOpacity style={styles.imagePicker} onPress={c.pickImage}>
          {c.image ? (
            <Image source={{ uri: c.image }} style={styles.previewImage} />
          ) : (
            <View style={{ alignItems: 'center' }}>
              <Ionicons name="camera-outline" size={30} color="#888" />
              <Text style={{ color: '#888', marginTop: 6 }}>Anexar Foto</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Botão */}
        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={c.loading}>
          {c.loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {existingData ? 'Salvar Alterações' : 'Próximo'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAwareScrollView>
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
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    backgroundColor: '#FFF',
  },
  textArea: { flex: 1 },
  imagePicker: {
    borderWidth: 1.4,
    borderColor: '#ccc',
    borderRadius: 10,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  previewImage: { width: '100%', height: '100%', borderRadius: 10 },
  button: {
    backgroundColor: kPrimary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
