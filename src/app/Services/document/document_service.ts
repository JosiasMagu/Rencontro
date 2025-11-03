import { collection, addDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../app/config/firebaseConfig';
import { DocumentModel } from '../../Model/document/document_model';

export default class DocumentService {
  /**
   * 🔹 Define a coleção conforme o status
   */
  private getCollection(status: DocumentModel['status']) {
    if (status === 'ENCONTRADO' || status === 'DEVOLVIDO') {
      return collection(db, 'found_documents');
    }
    return collection(db, 'lost_documents');
  }

  /**
   * 🔹 Cria documento na coleção correta
   */
  async create(doc: Omit<DocumentModel, 'id'>): Promise<boolean> {
    try {
      const colRef = this.getCollection(doc.status);
      await addDoc(colRef, {
        ...doc,
        createdAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      console.error('[DocumentService] create error:', error);
      return false;
    }
  }

  /**
   * 🔹 Lista documentos conforme o tipo e status
   */
  async listByType(type: DocumentModel['type'], status: DocumentModel['status']): Promise<DocumentModel[]> {
    try {
      const colRef = this.getCollection(status);
      const q = query(colRef, where('type', '==', type));
      const snap = await getDocs(q);

      return snap.docs.map((d) => {
        const data = d.data() as any;
        return { id: d.id, ...data } as DocumentModel;
      });
    } catch (error) {
      console.error('[DocumentService] list error:', error);
      return [];
    }
  }
}
