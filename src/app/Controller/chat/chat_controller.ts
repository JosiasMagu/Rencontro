import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from '../../../app/config/firebaseConfig';

export default function useChatController(otherUserId?: string) {
  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => setCurrentUser(user));
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!currentUser?.uid || !otherUserId) return;

    const chatId =
      currentUser.uid < otherUserId
        ? `${currentUser.uid}_${otherUserId}`
        : `${otherUserId}_${currentUser.uid}`;

    const chatRef = collection(db, 'chats', chatId, 'messages');
    const q = query(chatRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMessages(list);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser, otherUserId]);

  const sendMessage = async (text: string, otherUserName: string) => {
    try {
      if (!currentUser?.uid || !otherUserId) return;
      if (!text.trim()) return;

      const chatId =
        currentUser.uid < otherUserId
          ? `${currentUser.uid}_${otherUserId}`
          : `${otherUserId}_${currentUser.uid}`;

      const chatRef = collection(db, 'chats', chatId, 'messages');

      await addDoc(chatRef, {
        text,
        senderId: currentUser.uid,
        receiverId: otherUserId,
        createdAt: serverTimestamp(),
      });

      // 🔹 Atualiza a lista de chats (para ChatListScreen)
      const chatDocRef = doc(db, 'chats', chatId);
      await setDoc(
        chatDocRef,
        {
          users: [currentUser.uid, otherUserId],
          lastMessage: text,
          updatedAt: serverTimestamp(),
          senderName: currentUser.displayName || 'Usuário',
          receiverName: otherUserName,
        },
        { merge: true }
      );

      // 🔹 Evita notificação para si próprio
      const notifRef = doc(db, 'notifications', `chat_${chatId}`);
      if (otherUserId !== currentUser.uid) {
        const notifSnap = await getDoc(notifRef);
        if (notifSnap.exists()) {
          await updateDoc(notifRef, {
            message: text,
            read: false,
            createdAt: serverTimestamp(),
          });
        } else {
          await setDoc(notifRef, {
            id: `chat_${chatId}`,
            title: `Mensagem de ${currentUser.displayName || 'Usuário'}`,
            message: text,
            receiverId: otherUserId,
            senderId: currentUser.uid,
            senderName: currentUser.displayName || 'Usuário',
            type: 'message',
            createdAt: serverTimestamp(),
            read: false,
          });
        }
      }
    } catch (err) {
      console.error('[ChatController] Erro ao enviar mensagem:', err);
    }
  };

  return { messages, loading, sendMessage, currentUser };
}
