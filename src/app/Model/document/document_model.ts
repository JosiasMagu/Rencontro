export type DocumentType = 'BI' | 'CARTA_CONDUCAO' | 'CARTAO_BANCARIO';
export type DocumentStatus = 'PERDIDO' | 'ENCONTRADO' | 'DEVOLVIDO';

export interface DocumentModel {
  id: string;
  type: DocumentType;
  ownerName: string;
  description?: string;
  status: DocumentStatus;
  date?: string;
  userId?: string;
  createdAt?: any;
}
