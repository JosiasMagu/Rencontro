export type FoundDocType = 'BI' | 'CARTA_CONDUCAO' | 'CARTAO_BANCARIO';

// 🔹 Etapa 1: dados básicos (rascunho inicial)
export interface FoundDraft {
  id?: string;                    // adicionado para facilitar o update posterior
  type: FoundDocType | null;      // tipo de documento
  ownerName: string;              // nome impresso no documento
  docNumber: string;              // número do documento (BI, carta, cartão)
  location?: string;              // local aproximado onde foi encontrado
  image?: string | null;          // URI da imagem (foto tirada ou da galeria)
  createdAt?: any;                // timestamp inicial (Firestore)
}

// 🔹 Etapa 2: confirmação da entrega (complemento)
export interface FoundRecord extends FoundDraft {
  status: 'ENCONTRADO';           // status fixo para identificá-lo nas tabs
  placeName: string;              // nome do local / autoridade onde entregou
  address?: string;               // endereço textual (opcional)
  policePost?: string | null;     // posto policial selecionado (opcional)
  deliveredAt: string;            // data e hora em ISO string
  refCode: string;                // código de referência gerado
  updatedAt?: any;                // serverTimestamp() na atualização
}