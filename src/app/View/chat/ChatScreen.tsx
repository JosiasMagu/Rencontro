import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { auth } from '../../../app/config/firebaseConfig';
import useChatController from '../../Controller/chat/chat_controller';

const kPrimary = '#0A57CC';
const kGray = '#A0A0A0';
const kLight = '#E8F0FF';

export default function ChatScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { otherUserId, otherUserName } = route.params;

  const { messages, loading, sendMessage } = useChatController(otherUserId);
  const currentUserId = auth.currentUser?.uid;
  const [text, setText] = useState('');

  const flatListRef = useRef<FlatList>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // 🔹 Auto-scroll ao final quando novas mensagens chegam
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 150);
    }
  }, [messages]);

  // 🔹 Listener para teclado
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage(text.trim(), otherUserName);
    setText('');

    // 🔹 Faz scroll até o fim após enviar
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      {/* === Header === */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{otherUserName}</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* === Corpo do Chat === */}
      <View style={styles.chatBody}>
        {loading ? (
          <ActivityIndicator size="large" color={kPrimary} style={{ marginTop: 30 }} />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MessageBubble
                text={item.text}
                isMine={item.senderId === currentUserId}
                time={
                  item.createdAt?.toDate?.()
                    ? new Date(item.createdAt.toDate()).toLocaleTimeString('pt-PT', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : ''
                }
              />
            )}
            contentContainerStyle={{ padding: 16, paddingBottom: keyboardVisible ? 180 : 80 }}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
          />
        )}
      </View>

      {/* === Input Fixo === */}
      <View style={styles.inputBarContainer}>
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Escreva uma mensagem..."
            placeholderTextColor={kGray}
            value={text}
            onChangeText={setText}
            multiline
          />
          <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
            <Ionicons name="send" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

/* === COMPONENTE DE MENSAGEM === */
const MessageBubble = ({ text, isMine, time }: any) => (
  <View
    style={[
      styles.messageBubble,
      isMine ? styles.myMessage : styles.theirMessage,
    ]}
  >
    <Text style={[styles.messageText, isMine && { color: '#FFF' }]}>{text}</Text>
    <Text style={[styles.time, isMine ? { color: '#EEE' } : { color: '#555' }]}>{time}</Text>
  </View>
);

/* === ESTILOS === */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFF',
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#111' },

  chatBody: { flex: 1 },

  messageBubble: {
    maxWidth: '75%',
    borderRadius: 16,
    padding: 10,
    marginVertical: 4,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: kPrimary,
    borderBottomRightRadius: 2,
  },
  theirMessage: {
    alignSelf: 'flex-start',
    backgroundColor: kLight,
    borderBottomLeftRadius: 2,
  },
  messageText: { fontSize: 15, lineHeight: 20 },
  time: { fontSize: 10, textAlign: 'right', marginTop: 2 },

  inputBarContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderColor: '#E0E0E0',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#FFF',
    color: '#111',
  },
  sendButton: {
    backgroundColor: kPrimary,
    borderRadius: 20,
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});
