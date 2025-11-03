import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  getDoc,
} from 'firebase/firestore';
import { auth, db } from '../../../app/config/firebaseConfig';

/**
 * Controlador de chat entre dois utilizadores (dono <-> encontrador)
 */
export default function useChatController(otherUserId: string) {
  const currentUser = auth.currentUser;
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔍 Log inicial para debug
  useEffect(() => {
    console.log('[ChatController] Iniciado. otherUserId:', otherUserId);
  }, [otherUserId]);

  // 🔹 Identificador único do chat (userId1_userId2)
  const chatId = currentUser?.uid && otherUserId
    ? [currentUser.uid, otherUserId].sort().join('_')
    : undefined;

  // === 🔹 Ouvinte de mensagens em tempo real
  useEffect(() => {
    if (!chatId) {
      console.warn('[ChatController] ⚠️ Chat ID não definido. Aguardando parâmetros válidos.');
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, `chats/${chatId}/messages`),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMessages(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [chatId]);

  // === 🔹 Enviar mensagem
  const sendMessage = async (text: string, otherUserName: string) => {
    if (!currentUser || !otherUserId) {
      console.error('[ChatController] ❌ currentUser ou otherUserId ausente.');
      return;
    }

    try {
      const safeChatId = [currentUser.uid, otherUserId].sort().join('_');
      const messageRef = collection(db, `chats/${safeChatId}/messages`);

      // 🔹 Adiciona a mensagem
      await addDoc(messageRef, {
        senderId: currentUser.uid,
        receiverId: otherUserId || 'unknown', // evita undefined
        text,
        createdAt: serverTimestamp(),
      });

      // 🔹 Cria/Atualiza metadados do chat principal (lista de conversas)
      await setDoc(
        doc(db, 'chats', safeChatId),
        {
          users: [currentUser.uid, otherUserId],
          lastMessage: text,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      console.log(`[ChatController] ✅ Mensagem enviada com sucesso para ${otherUserName}`);

      // === 🔔 Cria uma notificação para o receptor
      await createNotification(otherUserId, {
        title: 'Nova mensagem recebida',
        message: `Você recebeu uma nova mensagem de ${currentUser.displayName || 'um utilizador'}.`,
      });

    } catch (error) {
      console.error('[ChatController] Erro ao enviar mensagem:', error);
    }
  };

  // === 🔹 Função auxiliar para criar notificações
  const createNotification = async (receiverId: string, data: { title: string; message: string }) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', receiverId));
      if (!userDoc.exists()) {
        console.warn('[ChatController] ⚠️ Usuário receptor não encontrado.');
        return;
      }

      await addDoc(collection(db, 'notifications'), {
        ...data,
        receiverId,
        read: false,
        createdAt: serverTimestamp(),
      });

      console.log(`[ChatController] 🔔 Notificação criada para o usuário ${receiverId}`);
    } catch (error) {
      console.error('[ChatController] Erro ao criar notificação:', error);
    }
  };

  return { messages, loading, sendMessage };
}
