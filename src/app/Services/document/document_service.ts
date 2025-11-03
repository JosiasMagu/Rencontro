import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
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
   * 🔹 Normaliza dados para garantir compatibilidade nas buscas
   */
  private normalizeData(doc: Omit<DocumentModel, 'id'>) {
    const normalizeString = (v?: string) =>
      (v ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const normalizeType = (v?: string) => (v ?? '').trim().toUpperCase();
    const normalizeNumber = (v?: string) =>
      (v ?? '').trim().replace(/\s+/g, '').toUpperCase();

    return {
      ...doc,
      type: normalizeType(doc.type),
      ownerName: normalizeString(doc.ownerName),
      docNumber: normalizeNumber(doc.docNumber),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
  }

  /**
   * 🔹 Cria documento na coleção correta (com normalização)
   */
  async create(doc: Omit<DocumentModel, 'id'>): Promise<boolean> {
    try {
      const colRef = this.getCollection(doc.status);
      const normalized = this.normalizeData(doc);

      await addDoc(colRef, normalized);
      console.log('[DocumentService] Documento criado normalizado:', normalized);

      return true;
    } catch (error) {
      console.error('[DocumentService] create error:', error);
      return false;
    }
  }

  /**
   * 🔹 Lista documentos conforme o tipo e status
   */
  async listByType(
    type: DocumentModel['type'],
    status: DocumentModel['status']
  ): Promise<DocumentModel[]> {
    try {
      const colRef = this.getCollection(status);
      const normalizedType = type?.trim()?.toUpperCase();

      const q = query(colRef, where('type', '==', normalizedType));
      const snap = await getDocs(q);

      const docs = snap.docs.map((d) => {
        const data = d.data() as any;
        return { id: d.id, ...data } as DocumentModel;
      });

      console.log(`[DocumentService] ${docs.length} documentos encontrados para tipo=${normalizedType}`);
      return docs;
    } catch (error) {
      console.error('[DocumentService] listByType error:', error);
      return [];
    }
  }
}
