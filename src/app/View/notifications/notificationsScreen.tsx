import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  collection,
  query,
  onSnapshot,
  orderBy,
  doc,
  writeBatch,
  deleteDoc,
} from 'firebase/firestore';
import { db } from '../../../app/config/firebaseConfig';
import { useNavigation } from '@react-navigation/native';

const kPrimary = '#0A57CC';
const kGray = '#9AA0A6';

export default function NotificationScreen() {
  const navigation = useNavigation<any>();
  const [notifications, setNotifications] = useState<any[]>([]);

  // === 🔹 Atualiza em tempo real
  useEffect(() => {
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setNotifications(list);
    });
    return unsubscribe;
  }, []);

  // === 🔹 Marcar todas como lidas
  const markAllAsRead = async () => {
    const batch = writeBatch(db);
    notifications.forEach((n) => {
      if (!n.read) batch.update(doc(db, 'notifications', n.id), { read: true });
    });
    await batch.commit();
  };

  // === 🔹 Apagar todas
  const deleteAll = async () => {
    Alert.alert('Confirmar', 'Apagar todas as notificações?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        onPress: async () => {
          const batch = writeBatch(db);
          notifications.forEach((n) => batch.delete(doc(db, 'notifications', n.id)));
          await batch.commit();
        },
      },
    ]);
  };

  // === 🔹 Apagar uma só
  const deleteOne = async (id: string) => {
    await deleteDoc(doc(db, 'notifications', id));
  };

  // === 🔹 Clicar em uma notificação
  const handlePressNotification = (item: any) => {
    // Marcar como lida
    const ref = doc(db, 'notifications', item.id);
    if (!item.read) {
      writeBatch(db).update(ref, { read: true }).commit();
    }

    if (item.type === 'message' && item.senderId && item.senderName) {
      // 👇 Abre o chat diretamente
      navigation.navigate('ChatScreen', {
        otherUserId: item.senderId,
        otherUserName: item.senderName,
      });
    } else {
      Alert.alert('Notificação', item.message);
    }
  };

  // === 🔹 Render item
  const renderItem = ({ item }: any) => (
    <TouchableOpacity onPress={() => handlePressNotification(item)}>
      <View style={[styles.card, !item.read && styles.unread]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.message}>{item.message}</Text>
          <Text style={styles.time}>
            {new Date(item.createdAt?.toDate?.() ?? item.createdAt).toLocaleTimeString(
              'pt-PT',
              {
                hour: '2-digit',
                minute: '2-digit',
              }
            )}
          </Text>
        </View>
        <TouchableOpacity onPress={() => deleteOne(item.id)}>
          <Ionicons name="trash-outline" size={18} color={kGray} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notificações</Text>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={markAllAsRead}>
            <Text style={styles.actionText}>Marcar como lidas</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={deleteAll}>
            <Ionicons name="trash-outline" size={20} color={kGray} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Lista */}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.empty}>Nenhuma notificação encontrada.</Text>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

// === ESTILOS ===
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actionText: { color: kPrimary, fontSize: 13, fontWeight: '600' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  unread: { backgroundColor: '#EEF4FF' },
  title: { fontWeight: '700', fontSize: 14, color: kPrimary },
  message: { color: '#333', fontSize: 13, marginTop: 2 },
  time: { color: kGray, fontSize: 11, marginTop: 4 },
  empty: { textAlign: 'center', color: '#777', marginTop: 40 },
});
