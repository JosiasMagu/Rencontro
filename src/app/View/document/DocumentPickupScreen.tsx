import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    Linking,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useNavigation, useRoute } from '@react-navigation/native';
import { doc, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from '../../../app/config/firebaseConfig';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

const kPrimary = '#0A57CC';
const kGreen = '#2ECC71';
const kGray = '#A0A0A0';

export default function DocumentPickupScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { docData }: { docData: any } = route.params;
    const [loading, setLoading] = useState(false);
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [origin, setOrigin] = useState<any>(null);

    // === 📍 Ver no App ===
    const handleViewInApp = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permissão negada', 'Ative a localização para continuar.');
                return;
            }
            const userLocation = await Location.getCurrentPositionAsync({});
            setOrigin({
                latitude: userLocation.coords.latitude,
                longitude: userLocation.coords.longitude,
            });
            setShowMap(true);
        } catch (err) {
            console.error(err);
            Alert.alert('Erro', 'Não foi possível obter sua localização.');
        }
    };

    // === 🌍 Ver no Google Maps ===
    const handleViewInGoogle = () => {
        const destination = encodeURIComponent(docData.address || docData.location);
        const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
        Linking.openURL(url);
    };

    // === ✅ Confirmar levantamento ===
    // === ✅ Confirmar levantamento ===
    const handleConfirmPickup = async () => {
        Alert.alert(
            'Confirmação',
            'Tem certeza que já levantou o seu documento?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Sim, confirmei',
                    onPress: async () => {
                        try {
                            setLoading(true);

                            // 🔹 Deleta dos registros anteriores (perdido/encontrado)
                            await Promise.all([
                                deleteDoc(doc(db, 'lost_documents', docData.id)).catch(() => { }),
                                deleteDoc(doc(db, 'found_documents', docData.id)).catch(() => { }),
                            ]);

                            // 🔹 Pega o usuário logado
                            const { auth } = require('../../../app/config/firebaseConfig');
                            const user = auth.currentUser;

                            // 🔹 Cria o documento em returned_documents com userId incluído
                            const returnedRef = doc(db, 'returned_documents', docData.id);
                            await setDoc(returnedRef, {
                                ...docData,
                                userId: user?.uid || null, // ✅ adiciona o campo essencial
                                status: 'DEVOLVIDO',
                                returnedAt: new Date().toISOString(),
                                createdAt: docData.createdAt || new Date().toISOString(),
                            });

                            setIsConfirmed(true);
                            Alert.alert('✅ Sucesso', 'Documento marcado como devolvido.');
                            navigation.navigate('Home');
                        } catch (err) {
                            console.error('Erro ao mover documento:', err);
                            Alert.alert('Erro', 'Não foi possível atualizar o status.');
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ]
        );
    };

    // === Destino (coordenadas simuladas) ===
    const destination = {
        latitude: docData.latitude || -19.8369, // substitui por coordenadas reais, se tiveres
        longitude: docData.longitude || 34.8389,
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={22} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Seu Documento foi Encontrado!</Text>
                <View style={{ width: 22 }} />
            </View>

            {/* Mensagem */}
            <View style={styles.successCard}>
                <Ionicons name="checkmark-circle-outline" size={22} color={kGreen} />
                <View style={{ marginLeft: 8 }}>
                    <Text style={styles.successTitle}>Boas notícias!</Text>
                    <Text style={styles.successText}>Temos um documento com o seu nome.</Text>
                </View>
            </View>

            {/* Documento */}
            <View style={styles.documentCard}>
                <View style={styles.iconBox}>
                    <Ionicons name="document-text-outline" size={28} color={kPrimary} />
                </View>
                <View>
                    <Text style={styles.docType}>
                        {docData.type === 'CARTA_CONDUCAO'
                            ? 'Carta de Condução'
                            : docData.type === 'CARTAO_BANCARIO'
                                ? 'Cartão Bancário'
                                : 'Bilhete de Identidade'}
                    </Text>
                    <Text style={styles.docName}>{docData.ownerName}</Text>
                </View>
            </View>

            {/* Ponto de Entrega */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Ponto de Entrega</Text>

                <View style={styles.row}>
                    <Ionicons name="shield-outline" size={18} color="#555" />
                    <Text style={styles.rowText}>{docData.location || '—'}</Text>
                </View>

                <View style={styles.row}>
                    <Ionicons name="location-outline" size={18} color="#555" />
                    <Text style={[styles.rowText, { color: kPrimary }]}>
                        {docData.address || '—'}
                    </Text>
                </View>

                {/* Mapa base */}
                <View style={styles.mapBox}>
                    {showMap ? (
                        origin ? (
                            <MapView
                                provider={PROVIDER_GOOGLE}
                                style={styles.map}
                                initialRegion={{
                                    latitude: origin.latitude,
                                    longitude: origin.longitude,
                                    latitudeDelta: 0.05,
                                    longitudeDelta: 0.05,
                                }}
                            >
                                <Marker coordinate={origin} title="Você" pinColor="blue" />
                                <Marker coordinate={destination} title="Destino" pinColor="red" />
                                <Polyline
                                    coordinates={[origin, destination]}
                                    strokeColor={kPrimary}
                                    strokeWidth={4}
                                />
                            </MapView>
                        ) : (
                            <ActivityIndicator size="large" color={kPrimary} />
                        )
                    ) : (
                        <>
                            <Ionicons name="map-outline" size={42} color={kPrimary} />
                            <Ionicons
                                name="location-outline"
                                size={20}
                                color="#E74C3C"
                                style={{ position: 'absolute', top: 10, right: 10 }}
                            />
                        </>
                    )}
                </View>

                {/* Opções */}
                <View style={styles.routeButtons}>
                    <TouchableOpacity style={styles.routeOption} onPress={handleViewInApp}>
                        <Ionicons name="navigate-outline" size={18} color={kPrimary} />
                        <Text style={styles.routeText}>Ver no App</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.routeOption} onPress={handleViewInGoogle}>
                        <Ionicons name="logo-google" size={18} color={kPrimary} />
                        <Text style={styles.routeText}>Ver no Google</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Instruções */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Como Retirar o Seu Documento</Text>
                <Text style={styles.instruction}>• Dirija-se ao local indicado no mapa.</Text>
                <Text style={styles.instruction}>• Apresente um documento de identificação válido.</Text>
                <Text style={styles.instruction}>• Mencione o número do seu relatório de perda.</Text>
                <Text style={styles.instruction}>• Horário: 09h00 – 18h00 (Seg–Sex).</Text>
            </View>

            {/* Botões */}
            <TouchableOpacity
                style={[styles.confirmButton, loading && { opacity: 0.6 }]}
                onPress={handleConfirmPickup}
                disabled={loading}
            >
                <Text style={styles.confirmText}>Confirmar Levantamento</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[
                    styles.thanksButton,
                    !isConfirmed && { backgroundColor: '#F5F5F5', borderColor: '#E0E0E0' },
                ]}
                disabled={!isConfirmed}
            >
                <Text
                    style={[styles.thanksText, !isConfirmed && { color: kGray }]}
                >
                    Agradecer ao Encontrador
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    headerTitle: { fontSize: 17, fontWeight: '600' },
    successCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8F8EF', borderRadius: 12, padding: 12, marginBottom: 12 },
    successTitle: { fontWeight: '700', color: kGreen, fontSize: 14 },
    successText: { color: '#333', fontSize: 13 },
    documentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, padding: 12, marginBottom: 12 },
    iconBox: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#E8F0FF', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
    docType: { fontWeight: '600', color: '#111' },
    docName: { color: '#444', fontSize: 13 },
    card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginVertical: 8, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 2, elevation: 1 },
    sectionTitle: { fontWeight: '700', fontSize: 14, marginBottom: 8 },
    row: { flexDirection: 'row', alignItems: 'center', marginVertical: 2 },
    rowText: { marginLeft: 8, color: '#333', fontSize: 13 },
    mapBox: { height: 200, backgroundColor: '#E8F0FF', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginVertical: 8, overflow: 'hidden' },
    map: { width: '100%', height: '100%' },
    routeButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
    routeOption: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D0D0D0', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10, flex: 0.48 },
    routeText: { color: kPrimary, fontWeight: '600', marginLeft: 6 },
    instruction: { color: '#555', fontSize: 13, marginVertical: 2 },
    confirmButton: { backgroundColor: kPrimary, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 20 },
    confirmText: { color: '#FFF', fontWeight: '700' },
    thanksButton: { borderWidth: 1, borderColor: kPrimary, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 12 },
    thanksText: { color: kPrimary, fontWeight: '700' },
});
