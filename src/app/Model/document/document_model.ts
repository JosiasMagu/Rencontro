export type DocumentType = 'BI' | 'CARTA_CONDUCAO' | 'CARTAO_BANCARIO';
export type DocumentStatus = 'PERDIDO' | 'ENCONTRADO' | 'DEVOLVIDO';

export interface DocumentModel {
  id: string;

  // 🔹 Tipo e status
  type: DocumentType;
  status: DocumentStatus;

  // 🔹 Dados do documento
  ownerName: string;
  docNumber?: string; // ✅ Adicionado (usado em buscas e matches)
  description?: string;
  image?: string | null;

  // 🔹 Localização (opcional)
  location?: string;
  address?: string;
  latitude?: number;
  longitude?: number;

  // 🔹 Metadados e controle
  refCode?: string;
  userId?: string;
  createdAt?: any;
  updatedAt?: any;
  date?: string;
}
