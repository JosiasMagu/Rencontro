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
  DocumentData,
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
  // 🔹 Buscar correspondências (matches) — versão final OR lógico
  // ========================================================
  async fetchPossibleMatches(docData: any): Promise<any[]> {
    try {
      const { type, ownerName, docNumber, status } = docData;

      if (!type) {
        console.warn('[MATCH] Tipo ausente — não é possível buscar.');
        return [];
      }

      // 🔹 Define a coleção alvo dinamicamente
      const isLost = (status ?? '').toString().toUpperCase() === 'PERDIDO';
      const targetCollection = isLost ? 'found_documents' : 'lost_documents';
      const targetRef = collection(db, targetCollection);

      // 🔹 Normaliza valores
      const normType = type.trim().toUpperCase();
      const normName =
        ownerName?.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') || '';
      const normNumber = docNumber?.replace(/\s+/g, '').trim() || '';

      // 🔹 Busca todos documentos do mesmo tipo
      const q = query(targetRef, where('type', '==', normType));
      const snap = await getDocs(q);

      const allDocs = snap.docs.map((d) => {
        const data = d.data() as DocumentData;
        return { id: d.id, ...data };
      });

      // 🔹 Filtra localmente: (type + ownerName) OU (type + docNumber)
      const matches = allDocs.filter((m: any) => {
        const mName =
          m.ownerName?.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') || '';
        const mNumber = m.docNumber?.replace(/\s+/g, '').trim() || '';
        const mType = m.type?.trim().toUpperCase() || '';

        const sameType = mType === normType;
        const sameName = normName && mName === normName;
        const sameNumber = normNumber && mNumber === normNumber;

        // 🔸 Condição OR: (type + name) OU (type + number) OU (todos)
        return sameType && (sameName || sameNumber);
      });

      console.log('[MATCH CONTROLLER] Total encontrados:', matches.length);
      matches.forEach((m: any) =>
        console.log(
          `[MATCH] ${m.ownerName || '-'} | ${m.docNumber || '-'} | tipo=${m.type || '-'}` 
        )
      );

      return matches;
    } catch (error) {
      console.error('[fetchPossibleMatches] erro:', error);
      return [];
    }
  }

  // ========================================================
  // 🟢 SUPORTE: Atualizar, apagar e mover
  // ========================================================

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

  async deleteDocument(collectionName: string, id: string): Promise<boolean> {
    try {
      await deleteDoc(doc(db, collectionName, id));
      return true;
    } catch (err) {
      console.error('[DocumentController] deleteDocument error:', err);
      return false;
    }
  }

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
