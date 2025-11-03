import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../app/config/firebaseConfig';
import { LostDocumentModel } from '../../Model/document/document_lost_model';

/**
 * Serviço responsável por salvar documentos PERDIDOS.
 */
export default class DocumentLostService {
  private col = collection(db, 'lost_documents'); // ✅ mudou de 'documents' para 'lost_documents'

  async create(doc: LostDocumentModel): Promise<boolean> {
    try {
      await addDoc(this.col, {
        ...doc,
        status: 'PERDIDO', // ✅ define status fixo
        createdAt: serverTimestamp(),
      });
      console.log('[Firestore] Documento PERDIDO salvo com sucesso.');
      return true;
    } catch (error) {
      console.error('[DocumentLostService] create error:', error);
      return false;
    }
  }
}
