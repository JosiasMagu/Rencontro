import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { auth, db } from '../../config/firebaseConfig';
import { signOut, updatePassword, updateProfile } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

const kPrimary = '#0A57CC';
const kGray = '#A0A0A0';
const kBg = '#F8FAFC';

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const user = auth.currentUser;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [editing, setEditing] = useState(false);

  // === Carrega dados do Firestore ===
  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, 'users', user.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          setName(data.displayName || '');
          setPhone(data.phone || '');
        } else {
          setName(user.displayName || '');
        }
      } catch (e) {
        console.error('Erro ao buscar dados do usuário:', e);
      }
    };

    fetchUserData();
  }, [user]);

  // === Atualiza perfil ===
  const handleSave = async () => {
    if (!user) return;
    try {
      if (name.trim() === '' || phone.trim() === '') {
        Alert.alert('Aviso', 'Preencha nome e telefone corretamente.');
        return;
      }

      await updateProfile(user, { displayName: name });
      const docRef = doc(db, 'users', user.uid);
      await updateDoc(docRef, { displayName: name, phone });

      if (newPassword) {
        await updatePassword(user, newPassword);
      }

      setEditing(false);
      setNewPassword('');
      Alert.alert('✅ Sucesso', 'Perfil atualizado com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      Alert.alert('Erro', 'Não foi possível atualizar o perfil.');
    }
  };

  const handleLogout = async () => {
    Alert.alert('Sair', 'Deseja realmente sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await signOut(auth);
          navigation.reset({
            index: 0,
            routes: [{ name: 'Welcome' }],
          });
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Perfil</Text>
        {!editing && (
          <TouchableOpacity onPress={() => setEditing(true)}>
            <Ionicons name="create-outline" size={22} color={kPrimary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Card de Informações */}
      <View style={styles.card}>
        <Ionicons name="person-circle-outline" size={80} color={kPrimary} style={{ alignSelf: 'center' }} />
        <Text style={styles.userEmail}>{user?.email}</Text>

        {/* Nome */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            style={[styles.input, !editing && styles.readOnly]}
            value={name}
            editable={editing}
            onChangeText={setName}
          />
        </View>

        {/* Telefone */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Telefone</Text>
          <TextInput
            style={[styles.input, !editing && styles.readOnly]}
            value={phone}
            editable={editing}
            keyboardType="phone-pad"
            onChangeText={setPhone}
          />
        </View>

        {/* Nova senha */}
        {editing && (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nova Senha</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
          </View>
        )}

        {/* Botões de Ação */}
        {editing ? (
          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#E74C3C' }]}
              onPress={() => setEditing(false)}
            >
              <Text style={styles.actionText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleSave}>
              <Text style={styles.actionText}>Salvar</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      {/* Seções Extras */}
      <View style={styles.section}>
        {/* 💬 NOVO BOTÃO: Minhas Conversas */}
        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => navigation.navigate('ChatList')}
        >
          <Ionicons name="chatbubbles-outline" size={20} color="#333" />
          <Text style={styles.optionText}>Minhas Conversas</Text>
          <Ionicons name="chevron-forward" size={18} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => navigation.navigate('NotificationSettings')}
        >
          <Ionicons name="notifications-outline" size={20} color="#333" />
          <Text style={styles.optionText}>Notificações</Text>
          <Ionicons name="chevron-forward" size={18} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => navigation.navigate('PrivacyTerms')}
        >
          <Ionicons name="shield-checkmark-outline" size={20} color="#333" />
          <Text style={styles.optionText}>Privacidade e Termos</Text>
          <Ionicons name="chevron-forward" size={18} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.optionRow} onPress={handleLogout}>
          <Ionicons name="exit-outline" size={20} color="#E74C3C" />
          <Text style={[styles.optionText, { color: '#E74C3C' }]}>Sair</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: kBg, padding: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 20, fontWeight: '700', color: '#111' },

  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
    marginBottom: 16,
  },
  userEmail: { textAlign: 'center', color: '#555', marginVertical: 6 },
  inputGroup: { marginTop: 10 },
  label: { color: '#666', fontSize: 13, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    color: '#111',
  },
  readOnly: { backgroundColor: '#F2F2F2' },

  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  actionBtn: {
    flex: 1,
    backgroundColor: kPrimary,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  actionText: { color: '#FFF', fontWeight: '700' },

  section: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingVertical: 4,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  optionText: { flex: 1, marginLeft: 10, fontSize: 15, color: '#333' },
});
