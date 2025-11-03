import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/appNavigation';
import { getAuth } from 'firebase/auth';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

const HomeScreen: React.FC = () => {
    const nav = useNavigation<HomeScreenNavigationProp>();
    const user = getAuth().currentUser; // ✅ Busca o usuário logado diretamente

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <ScrollView contentContainerStyle={styles.container}>
                {/* === Cabeçalho === */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.welcome}>Bem-vindo(a)!</Text>
                        <Text style={styles.subtitle}>{user?.displayName ?? 'Usuário'}</Text>
                    </View>
                    <Ionicons name="notifications-outline" size={22} color="#000" />
                </View>

                {/* === Cards de Documentos === */}
                <TouchableOpacity
                    style={[styles.card, { backgroundColor: '#0078D7' }]}
                    onPress={() => nav.navigate('DocumentList', { type: 'BI' })}
                >
                    <Ionicons name="id-card-outline" size={24} color="#fff" />
                    <Text style={styles.cardText}>Bilhete de Identidade</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.card, { backgroundColor: '#0095E9' }]}
                    onPress={() => nav.navigate('DocumentList', { type: 'CARTA_CONDUCAO' })}
                >
                    <Ionicons name="car-outline" size={24} color="#fff" />
                    <Text style={styles.cardText}>Carta de Condução</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.card, { backgroundColor: '#00AEEF' }]}
                    onPress={() => nav.navigate('DocumentList', { type: 'CARTAO_BANCARIO' })}
                >
                    <Ionicons name="card-outline" size={24} color="#fff" />
                    <Text style={styles.cardText}>Cartão Bancário</Text>
                </TouchableOpacity>

                {/* === Botões === */}
                <TouchableOpacity
                    style={styles.buttonPrimary}
                    onPress={() => nav.navigate('DocumentLost' as never)} // ✅ navega para a tela
                >
                    <Text style={styles.buttonText}>Perdi um Documento</Text>
                </TouchableOpacity>


                <TouchableOpacity
                    style={styles.buttonOutline}
                    onPress={() => nav.navigate('DocumentFound' as never)}
                >
                    <Text style={styles.buttonOutlineText}>Encontrei um Documento</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default HomeScreen;

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: '#F8F9FA',
        flexGrow: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    welcome: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000',
    },
    subtitle: {
        color: '#666',
        fontSize: 14,
        marginTop: 2,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 32, // 🔹 aumentei a altura dos cards
        paddingHorizontal: 22,
        borderRadius: 14,
        marginVertical: 4,
        gap: 12,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 17,
    },
    buttonPrimary: {
        backgroundColor: '#0A57CC',
        borderRadius: 10,
        paddingVertical: 12, // 🔹 levemente mais baixo
        alignItems: 'center',
        marginTop: 65,
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    buttonOutline: {
        borderColor: '#0A57CC',
        borderWidth: 1.5,
        borderRadius: 10,
        paddingVertical: 12, // 🔹 levemente mais baixo
        alignItems: 'center',
        marginTop: 10,
    },
    buttonOutlineText: {
        color: '#0A57CC',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
