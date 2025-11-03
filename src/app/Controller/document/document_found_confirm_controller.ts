import { useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { serverTimestamp } from 'firebase/firestore';
import * as Location from 'expo-location';
import { FoundRecord } from '../../Model/document/document_found_model';
import DocumentFoundService from '../../Services/document/document_found_service';

export default function useDocumentFoundConfirmController() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { id, draft } = route.params;

  const service = new DocumentFoundService();

  // === Estados ===
  const [placeName, setPlaceName] = useState('');
  const [address, setAddress] = useState('');
  const [selectedPolicePost, setSelectedPolicePost] = useState<string | null>(null);
  const [selectedCoords, setSelectedCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [date, setDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refCode] = useState(DocumentFoundService.generateRefCode());

  const goBack = () => navigation.goBack();
  const openDatePicker = () => setShowDatePicker(true);

  // === Controle de data e hora ===
  const handleDateChange = (event: any, selected?: Date) => {
    if (event?.type === 'dismissed') {
      setShowDatePicker(false);
      return;
    }
    setShowDatePicker(false);
    if (selected) {
      const now = new Date();
      if (selected > now) {
        Alert.alert('Aviso', 'A data não pode ser futura.');
        return;
      }
      setDate(selected);
      setShowTimePicker(true);
    }
  };

  const handleTimeChange = (event: any, selected?: Date) => {
    if (event?.type === 'dismissed') {
      setShowTimePicker(false);
      return;
    }
    setShowTimePicker(false);
    if (selected) {
      const newDate = new Date(date);
      newDate.setHours(selected.getHours());
      newDate.setMinutes(selected.getMinutes());
      const now = new Date();
      if (newDate > now) {
        Alert.alert('Aviso', 'A hora não pode ser futura.');
        return;
      }
      setDate(newDate);
    }
  };

  // === Mapa ===
  const openPoliceMap = () => {
    navigation.navigate('PoliceMapPicker', {
      onSelect: (name: string, coords?: { latitude: number; longitude: number }) => {
        setSelectedPolicePost(name);
        if (coords) setSelectedCoords(coords);
      },
    });
  };

  /**
   * ✅ Confirmação com fallback completo:
   * - Se usuário escolheu no mapa → usa coords
   * - Se não → tenta localização atual
   * - Se falhar → usa posição padrão Beira
   */
  const confirm = async (extraData?: any) => {
    try {
      if (!placeName && !address && !selectedPolicePost) {
        Alert.alert('Aviso', 'Informe ao menos o local de entrega ou endereço.');
        return;
      }

      setLoading(true);

      let latitude = selectedCoords?.latitude;
      let longitude = selectedCoords?.longitude;

      // 1️⃣ Se o usuário não selecionou no mapa
      if (!latitude || !longitude) {
        if (!address && !placeName) {
          // 2️⃣ Tenta localização atual
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status === 'granted') {
            const userLoc = await Location.getCurrentPositionAsync({});
            latitude = userLoc.coords.latitude;
            longitude = userLoc.coords.longitude;
          } else {
            // 3️⃣ Fallback Beira
            latitude = -19.8369;
            longitude = 34.8389;
          }
        } else {
          // Tem endereço mas não coordenadas
          latitude = -19.8369;
          longitude = 34.8389;
        }
      }

      // ✅ Garante que nunca envia undefined
      const safeLat = latitude ?? -19.8369;
      const safeLng = longitude ?? 34.8389;

      // === Monta o registro completo ===
      const record: FoundRecord = {
        ...draft,
        status: 'ENCONTRADO',
        placeName: placeName || 'Local não especificado',
        address: address || 'Endereço não informado',
        policePost: selectedPolicePost,
        deliveredAt: date.toISOString(),
        latitude: safeLat,
        longitude: safeLng,
        refCode,
        updatedAt: serverTimestamp(),
        ...extraData,
      };

      const success = await service.confirmDelivery(id, record);

      if (success) {
        Alert.alert('✅ Sucesso', 'Documento registrado com sucesso!');
        navigation.navigate('Home');
      } else {
        Alert.alert('Erro', 'Falha ao atualizar o documento.');
      }
    } catch (error) {
      console.error('[ConfirmController] Erro:', error);
      Alert.alert('Erro', 'Falha inesperada ao confirmar.');
    } finally {
      setLoading(false);
    }
  };

  return {
    placeName,
    setPlaceName,
    address,
    setAddress,
    selectedPolicePost,
    setSelectedPolicePost,
    selectedCoords,
    setSelectedCoords,
    date,
    setDate,
    showDatePicker,
    showTimePicker,
    handleDateChange,
    handleTimeChange,
    openDatePicker,
    openPoliceMap,
    confirm,
    loading,
    setLoading,
    goBack,
    refCode,
  };
}
