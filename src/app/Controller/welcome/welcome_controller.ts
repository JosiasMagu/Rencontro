// src/controllers/welcomeController.ts
import { NavigationProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/appNavigation';

export class WelcomeController {
  // Navegar para a tela de login
  onEntrar(navigation: NavigationProp<RootStackParamList>) {
    navigation.navigate('Login');
  }

  // Navegar para a tela de inscrição
  onInscrever(navigation: NavigationProp<RootStackParamList>) {
    navigation.navigate('SignUp');
  }
}
