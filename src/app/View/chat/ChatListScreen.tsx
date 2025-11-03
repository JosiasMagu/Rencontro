import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { auth, db } from '../../../app/config/firebaseConfig';
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';

const kPrimary = '#0A57CC';
const kGray = '#999';

export default function ChatListScreen() {
  const navigation = useNavigation<any>();
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser) return;

    // 🔹 Escuta todas as conversas em que o usuário participa
    const q = query(
      collection(db, 'chats'),
      where('users', 'array-contains', currentUser.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setChats(list);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser]);

  const openChat = (chat: any) => {
    const otherId = chat.users.find((u: string) => u !== currentUser?.uid);
    const otherName =
      chat.participantNames?.[otherId] || chat.otherUserName || 'Usuário';

    navigation.navigate('ChatScreen', {
      otherUserId: otherId,
      otherUserName: otherName,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Minhas Conversas</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={22} color="#000" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={kPrimary} style={{ marginTop: 30 }} />
      ) : chats.length === 0 ? (
        <Text style={styles.empty}>Nenhuma conversa encontrada.</Text>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.chatItem}
              onPress={() => openChat(item)}
            >
              <Ionicons name="chatbubbles-outline" size={24} color={kPrimary} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.name}>
                  {item.participantNames?.[item.users.find((u: string) => u !== currentUser?.uid)] ||
                    item.otherUserName ||
                    'Usuário'}
                </Text>
                <Text style={styles.lastMsg} numberOfLines={1}>
                  {item.lastMessage || 'Sem mensagens'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={kGray} />
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: '700', color: '#111' },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  name: { fontWeight: '700', color: '#111', fontSize: 14 },
  lastMsg: { color: kGray, fontSize: 12, marginTop: 2 },
  empty: { textAlign: 'center', color: kGray, marginTop: 40 },
});
