import {
  addDoc,
  updateDoc,
  doc,
  collection,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '../../../app/config/firebaseConfig';
import { FoundDraft, FoundRecord } from '../../Model/document/document_found_model';

/**
 * Serviço responsável por salvar e atualizar documentos ENCONTRADOS.
 */
export default class DocumentFoundService {
  private collectionRef = collection(db, 'found_documents');

  /**
   * 🔹 Etapa 1: Cria o documento inicial (rascunho).
   * Retorna o ID gerado.
   */
  async createDraft(draft: FoundDraft): Promise<string | null> {
    try {
      const user = auth.currentUser;

      if (!user) {
        console.warn('[DocumentFoundService] Nenhum usuário logado encontrado.');
        return null;
      }

      const newDoc = await addDoc(this.collectionRef, {
        ...draft,
        userId: user.uid,
        status: 'ENCONTRADO',
        createdAt: serverTimestamp(),
      });

      return newDoc.id;
    } catch (error) {
      console.error('[DocumentFoundService] Erro ao criar rascunho:', error);
      return null;
    }
  }

  /**
   * 🔹 Etapa 2: Atualiza o documento existente com os dados de confirmação.
   * ✅ Corrigido para eliminar campos undefined (erro do Firestore)
   */
  async confirmDelivery(id: string, data: FoundRecord): Promise<boolean> {
    try {
      const ref = doc(this.collectionRef, id);

      // ✅ Remove campos undefined para evitar erro do Firestore
      const cleanData: any = Object.fromEntries(
        Object.entries(data).filter(([_, v]) => v !== undefined)
      );

      // ✅ Força coordenadas padrão da Beira se não houver latitude/longitude
      if (cleanData.latitude == null) cleanData.latitude = -19.8369;
      if (cleanData.longitude == null) cleanData.longitude = 34.8389;

      await updateDoc(ref, {
        ...cleanData,
        status: 'ENCONTRADO',
        updatedAt: serverTimestamp(),
      });

      return true;
    } catch (error) {
      console.error('[DocumentFoundService] Erro ao confirmar entrega:', error);
      return false;
    }
  }

  /**
   * 🔹 Gera código de referência único.
   */
  static generateRefCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    return Array.from({ length: 6 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join('');
  }
}
