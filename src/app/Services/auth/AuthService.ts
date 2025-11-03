import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../config/firebaseConfig';
import Credentials from '../../Model/auth/Credentials';

export default class AuthService {
  async signIn(
    c: Credentials
  ): Promise<{ success: boolean; message: string }> {
    try {
      console.log('[AuthService] Tentando login...');

      if (!c.email.trim() || !c.password.trim()) {
        return { success: false, message: 'Preencha o e-mail e a senha.' };
      }

      const cred = await signInWithEmailAndPassword(
        auth,
        c.email.trim(),
        c.password
      );

      const user = cred.user;

      await setDoc(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          email: user.email ?? c.email,
          displayName: user.displayName ?? '',
          lastLogin: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      console.log(`[AuthService] ✅ Login: ${c.email}`);
      return { success: true, message: 'Login efetuado com sucesso!' };
    } catch (error: any) {
      console.error('[AuthService] ❌ Erro no login:', error.code || error.message);

      let message = 'Erro ao fazer login. Verifique suas credenciais.';
      switch (error?.code) {
        case 'auth/invalid-email':
          message = 'O e-mail informado é inválido.';
          break;
        case 'auth/user-not-found':
          message = 'Usuário não encontrado.';
          break;
        case 'auth/wrong-password':
          message = 'Senha incorreta.';
          break;
        case 'auth/network-request-failed':
          message = 'Sem conexão com a internet.';
          break;
      }

      return { success: false, message };
    }
  }

  async signOut(): Promise<{ success: boolean; message: string }> {
    try {
      await firebaseSignOut(auth);
      console.log('[AuthService] ✅ Logout');
      return { success: true, message: 'Sessão encerrada com sucesso.' };
    } catch {
      return { success: false, message: 'Erro ao encerrar sessão. Tente novamente.' };
    }
  }

  get currentUser() {
    return auth.currentUser;
  }
}
