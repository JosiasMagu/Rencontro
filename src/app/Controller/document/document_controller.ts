import {
  collection,
  getDocs,
  query,
  where,
  doc,
  deleteDoc,
  updateDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../../app/config/firebaseConfig';
import DocumentService from '../../Services/document/document_service';
import { DocumentModel } from '../../Model/document/document_model';
import { LostDocumentModel } from '../../Model/document/document_lost_model';
import { FoundRecord } from '../../Model/document/document_found_model';

export default class DocumentController {
  private service = new DocumentService();

  // ========================================================
  // 🔹 Listar documentos conforme tipo e status
  // ========================================================
  async fetchDocuments(
    type: DocumentModel['type'],
    status: DocumentModel['status']
  ): Promise<DocumentModel[]> {
    return await this.service.listByType(type, status);
  }

  // ========================================================
  // 🔹 Criar documento novo
  // ========================================================
  async addDocument(doc: Omit<DocumentModel, 'id'>): Promise<boolean> {
    return await this.service.create(doc);
  }

  // ========================================================
  // 🔹 Buscar correspondências (matches)
  // ========================================================
  async fetchPossibleMatches(
    doc: LostDocumentModel | FoundRecord
  ): Promise<DocumentModel[]> {
    try {
      const isLost = doc.status === 'PERDIDO';
      const oppositeCol = isLost
        ? collection(db, 'found_documents')
        : collection(db, 'lost_documents');

      const q = query(oppositeCol, where('type', '==', doc.type));
      const snap = await getDocs(q);

      const matches = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as any))
        .filter(
          (d) =>
            d.docNumber === (doc as any).docNumber ||
            d.ownerName?.toLowerCase() ===
              (doc as any).ownerName?.toLowerCase()
        );

      return matches as DocumentModel[];
    } catch (error) {
      console.error('[DocumentController] fetchPossibleMatches error:', error);
      return [];
    }
  }

  // ========================================================
  // 🟢 NOVAS FUNÇÕES DE SUPORTE A DETALHES / AÇÕES
  // ========================================================

  /** 🔹 Atualiza dados de um documento (edição única) */
  async updateDocument(
    collectionName: string,
    id: string,
    data: Record<string, any>
  ): Promise<boolean> {
    try {
      await updateDoc(doc(db, collectionName, id), {
        ...data,
        updatedAt: serverTimestamp(),
      });
      return true;
    } catch (err) {
      console.error('[DocumentController] updateDocument error:', err);
      return false;
    }
  }

  /** 🔹 Remove documento de uma coleção */
  async deleteDocument(collectionName: string, id: string): Promise<boolean> {
    try {
      await deleteDoc(doc(db, collectionName, id));
      return true;
    } catch (err) {
      console.error('[DocumentController] deleteDocument error:', err);
      return false;
    }
  }

  /** 🔹 Move documento de "lost_documents" → "returned_documents" */
  async moveToReturned(docData: any): Promise<boolean> {
    try {
      const newRef = doc(collection(db, 'returned_documents'));
      await setDoc(newRef, {
        ...docData,
        status: 'DEVOLVIDO',
        returnedAt: new Date().toISOString(),
        createdAt: serverTimestamp(),
      });
      await deleteDoc(doc(db, 'lost_documents', docData.id));
      return true;
    } catch (err) {
      console.error('[DocumentController] moveToReturned error:', err);
      return false;
    }
  }
}
