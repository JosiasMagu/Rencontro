import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';

// Importando as telas
import WelcomeView from '../View/welcome/welcomeScreen';
import LoginView from '../View/auth/loginScreen';
import SignUpView from '../View/auth/signUpScreen';

// Tipagem para as rotas do Stack
export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
};

// Criação do Stack Navigator
const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerShown: false, // Oculta o cabeçalho padrão
        }}
      >
        <Stack.Screen name="Welcome" component={WelcomeView} />
        <Stack.Screen name="Login" component={LoginView} />
        <Stack.Screen name="SignUp" component={SignUpView} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
