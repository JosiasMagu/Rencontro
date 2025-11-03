export interface LostDocumentModel {
  id?: string; // ID gerado automaticamente pelo Firestore
  type: 'BI' | 'CARTA_CONDUCAO' | 'CARTAO_BANCARIO'; // tipo de documento
  ownerName: string; // nome completo no documento
  docNumber: string; // número de identificação ou número do cartão
  location?: string; // local onde pode ter perdido
  status: 'PERDIDO'; // sempre "PERDIDO" nesta tela
  userId: string; // UID do usuário logado
  createdAt: string; // data/hora da criação (ISO ou serverTimestamp)
}