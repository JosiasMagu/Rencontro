import { useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { FoundDocType, FoundDraft } from '../../Model/document/document_found_model';
import DocumentFoundService from '../../Services/document/document_found_service';

export default function useDocumentFoundController() {
  const navigation = useNavigation<any>();
  const service = new DocumentFoundService();

  const [type, setType] = useState<FoundDocType | null>(null);
  const [ownerName, setOwnerName] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [location, setLocation] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Escolher imagem
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const goBack = () => navigation.goBack();

  // 🔹 Submissão
  const submit = async () => {
    if (!type || !ownerName || !docNumber) {
      Alert.alert('Aviso', 'Preencha todos os campos obrigatórios.');
      return;
    }

    // Validação de formato
    if ((type === 'BI' || type === 'CARTA_CONDUCAO') && !/^\d{12}[A-Z]$/.test(docNumber)) {
      Alert.alert('Erro', 'Número inválido. Deve ter 12 dígitos e terminar com 1 letra maiúscula.');
      return;
    }
    if (type === 'CARTAO_BANCARIO' && !/^\d{16}$/.test(docNumber)) {
      Alert.alert('Erro', 'Número do cartão deve conter exatamente 16 dígitos.');
      return;
    }

    try {
      setLoading(true);

      const draft: FoundDraft = {
        type,
        ownerName,
        docNumber,
        location: location || undefined,
        image,
      };

      const id = await service.createDraft(draft);

      if (id) {
        navigation.navigate('DocumentFoundConfirm', { id, draft });
      } else {
        Alert.alert('Erro', 'Falha ao criar o documento encontrado.');
      }
    } catch (error) {
      console.error('[FoundController] Erro:', error);
      Alert.alert('Erro', 'Falha ao registrar o documento.');
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Retorno do hook (com setImage incluído)
  return {
    type,
    setType,
    ownerName,
    setOwnerName,
    docNumber,
    setDocNumber,
    location,
    setLocation,
    image,
    setImage,   // ✅ agora exportado corretamente
    pickImage,
    loading,
    submit,
    goBack,
  };
}
