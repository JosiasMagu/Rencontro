import { useState } from 'react';
import { Alert } from 'react-native';
import { getAuth } from 'firebase/auth';
import DocumentLostService from '../../Services/document/document_lost_service';
import { LostDocumentModel } from '../../Model/document/document_lost_model';

export default function useDocumentLostController(navigation: any) {
  const service = new DocumentLostService();

  const [type, setType] = useState<
    'BI' | 'CARTA_CONDUCAO' | 'CARTAO_BANCARIO' | undefined
  >(undefined);
  const [ownerName, setOwnerName] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  // validação
  const validate = (): boolean => {
    if (!type) {
      Alert.alert('Aviso', 'Selecione o tipo de documento.');
      return false;
    }
    if (!ownerName.trim()) {
      Alert.alert('Aviso', 'Informe o nome completo.');
      return false;
    }
    if (!docNumber.trim()) {
      Alert.alert('Aviso', 'Preencha o número do documento.');
      return false;
    }

    if (type === 'BI' || type === 'CARTA_CONDUCAO') {
      const regex = /^\d{12}[A-Z]$/;
      if (!regex.test(docNumber)) {
        Alert.alert(
          'Formato inválido',
          'O número deve conter 12 dígitos e terminar com uma letra MAIÚSCULA (ex: 123456789012A).'
        );
        return false;
      }
    }
    if (type === 'CARTAO_BANCARIO') {
      const regex = /^\d{16}$/;
      if (!regex.test(docNumber)) {
        Alert.alert(
          'Formato inválido',
          'O número do cartão deve conter exatamente 16 dígitos numéricos.'
        );
        return false;
      }
    }
    return true;
  };

  // envio
  const submit = async () => {
    if (!validate()) return;

    const user = getAuth().currentUser;
    if (!user) {
      Alert.alert('Erro', 'Usuário não autenticado.');
      return;
    }

    const newDoc: LostDocumentModel = {
      type: type as 'BI' | 'CARTA_CONDUCAO' | 'CARTAO_BANCARIO',
      ownerName,
      docNumber,
      location,
      status: 'PERDIDO',
      userId: user.uid,
      createdAt: new Date().toISOString(),
    };

    try {
      setLoading(true);
      const ok = await service.create(newDoc);
      if (ok) {
        Alert.alert('Sucesso', 'Ocorrência registrada com sucesso!');
        navigation.goBack();
      } else {
        Alert.alert('Erro', 'Falha ao registrar ocorrência.');
      }
    } catch (err) {
      console.error('[DocumentLostController] submit error:', err);
      Alert.alert('Erro', 'Não foi possível registrar.');
    } finally {
      setLoading(false);
    }
  };

  return {
    type,
    setType,
    ownerName,
    setOwnerName,
    docNumber,
    setDocNumber,
    location,
    setLocation,
    submit,
    loading,
  };
}
