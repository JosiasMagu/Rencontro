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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useChatController from '../../Controller/chat/chat_controller';

const kPrimary = '#0A57CC';
const kGray = '#777';
const kLight = '#F5F5F5'; // cor de fundo suave do chat
const kSend = '#0078FF'; // azul padrão sistema
const kReceive = '#FFFFFF'; // branco padrão

export default function ChatScreen({ route, navigation }: any) {
  const { otherUserId, otherUserName } = route.params;

  const { messages, loading, sendMessage, currentUser } = useChatController(otherUserId);
  const [text, setText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, []);

  const handleSend = async () => {
    if (!text.trim()) return;
    await sendMessage(text.trim(), otherUserName);
    setText('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{otherUserName}</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Mensagens */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={kPrimary} />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => {
            const isMine = item.senderId === currentUser?.uid;
            return (
              <View
                style={[
                  styles.messageContainer,
                  isMine ? styles.messageRight : styles.messageLeft,
                ]}
              >
                <View
                  style={[
                    styles.bubble,
                    isMine ? styles.bubbleRight : styles.bubbleLeft,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      isMine ? styles.textRight : styles.textLeft,
                    ]}
                  >
                    {item.text}
                  </Text>
                  <Text
                    style={[
                      styles.timeText,
                      isMine ? styles.timeRight : styles.timeLeft,
                    ]}
                  >
                    {new Date(
                      item.createdAt?.toDate?.() ?? item.createdAt
                    ).toLocaleTimeString('pt-PT', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>Nenhuma mensagem no momento.</Text>
          }
          contentContainerStyle={{ paddingVertical: 8 }}
        />
      )}

      {/* Campo de digitação */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Mensagem"
          placeholderTextColor={kGray}
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
          <Ionicons name="send" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: kLight },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#FFF',
    elevation: 2,
  },
  headerTitle: { fontWeight: '700', fontSize: 16, marginLeft: 8 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageContainer: { marginVertical: 4, marginHorizontal: 10 },
  messageLeft: { alignSelf: 'flex-start' },
  messageRight: { alignSelf: 'flex-end' },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: '80%',
  },
  bubbleLeft: {
    backgroundColor: kReceive,
    borderWidth: 1,
    borderColor: '#E1E1E1',
  },
  bubbleRight: {
    backgroundColor: kSend,
  },
  messageText: { fontSize: 15, lineHeight: 20 },
  textLeft: { color: '#000' },
  textRight: { color: '#FFF' },
  timeText: { fontSize: 10, marginTop: 4 },
  timeLeft: { color: '#888', textAlign: 'left' },
  timeRight: { color: '#E5E5E5', textAlign: 'right' },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderColor: '#DDD',
  },
  input: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: '#F1F1F1',
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 14,
    color: '#000',
  },
  sendButton: {
    marginLeft: 8,
    backgroundColor: kPrimary,
    padding: 10,
    borderRadius: 20,
  },
  empty: {
    textAlign: 'center',
    color: kGray,
    marginTop: 30,
    fontStyle: 'italic',
  },
});
