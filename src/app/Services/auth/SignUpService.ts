import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../config/firebaseConfig';
import UserModel from '../../Model/auth/user_model';

export default class SignUpService {
  async signUp(
    r: UserModel
  ): Promise<{ success: boolean; message: string }> {
    try {
      console.log('[SignUpService] Criando conta...');

      const cred = await createUserWithEmailAndPassword(
        auth,
        r.email.trim(),
        r.password
      );

      const user = cred.user;

      if (r.name) {
        await updateProfile(user, { displayName: r.name });
      }

      await setDoc(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          email: r.email,
          displayName: r.name ?? '',
          phone: r.phone ?? '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      console.log(`[SignUpService] ✅ Conta criada: ${r.email}`);
      return { success: true, message: 'Conta criada com sucesso!' };
    } catch (error: any) {
      console.error('[SignUpService] ❌ Erro:', error.code || error.message);

      let message = 'Erro ao criar conta.';
      switch (error?.code) {
        case 'auth/email-already-in-use':
          message = 'Este e-mail já está em uso.';
          break;
        case 'auth/invalid-email':
          message = 'E-mail inválido.';
          break;
        case 'auth/weak-password':
          message = 'A senha é muito fraca.';
          break;
        case 'auth/network-request-failed':
          message = 'Falha de conexão. Verifique sua internet.';
          break;
      }

      return { success: false, message };
    }
  }
}
