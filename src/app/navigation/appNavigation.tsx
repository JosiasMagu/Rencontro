import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// === Telas principais ===
import WelcomeScreen from '../View/welcome/welcomeScreen';
import LoginScreen from '../View/auth/loginScreen';
import SignUpScreen from '../View/auth/signUpScreen';

// === Telas de documentos ===
import HomeTabs from '../View/home/HomeTabs';
import DocumentListScreen from '../View/document/documentListScreen';
import DocumentLostView from '../View/document/document_lost_view';
import DocumentFoundView from '../View/document/document_found_view';
import DocumentFoundConfirmView from '../View/document/document_found_confirm_view';
import PoliceMapPicker from '../View/document/police_map_picker';

// === Telas de detalhes e fluxos ===
import DocumentDetailsScreen from '../View/document/DocumentDetailsScreen';
import DocumentMatchScreen from '../View/document/DocumentMatchScreen';
import DocumentPickupScreen from '../View/document/DocumentPickupScreen';
import DocumentReturnedDetails from '../View/document/DocumentReturnedDetails';

// === Telas de chat e comunicação ===
import ChatListScreen from '../View/chat/ChatListScreen';
import ChatScreen from '../View/chat/ChatScreen';

// === Telas de perfil e configurações ===
import ProfileScreen from '../View/profile/profileScreeen';
import NotificationSettings from '../View/profile/NotificationSettings';
import PrivacyTerms from '../View/profile/PrivacyTerms';
import NotificationScreen from '../View/notifications/notificationsScreen';

// === Tipagem das rotas ===
export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
  Home: undefined;
  DocumentList?: {
    type?: 'BI' | 'CARTA_CONDUCAO' | 'CARTAO_BANCARIO';
    isMyReports?: boolean;
  };
  DocumentLost?: undefined;
  DocumentFound?: undefined;
  DocumentFoundConfirm?: { selectedPolicePost?: string };
  PoliceMapPicker?: undefined;
  DocumentDetails: { doc: any; fromMatch?: boolean; fromMyReports?: boolean };
  DocumentMatchScreen: { doc: any; matches?: any[] };
  DocumentPickup: { docData: any };
  DocumentReturnedDetails: { doc: any };
  ChatList: undefined;
  ChatScreen: { otherUserId: string; otherUserName: string };
  Notifications: undefined;
  Profile?: undefined;
  NotificationSettings?: undefined;
  PrivacyTerms?: undefined;
};

// === Criação do Stack ===
const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName="Welcome"
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="Home" component={HomeTabs} />
      <Stack.Screen name="DocumentList" component={DocumentListScreen} />
      <Stack.Screen name="DocumentLost" component={DocumentLostView} />
      <Stack.Screen name="DocumentFound" component={DocumentFoundView} />
      <Stack.Screen
        name="DocumentFoundConfirm"
        component={DocumentFoundConfirmView}
      />
      <Stack.Screen name="PoliceMapPicker" component={PoliceMapPicker} />
      <Stack.Screen name="DocumentDetails" component={DocumentDetailsScreen} />
      <Stack.Screen
        name="DocumentMatchScreen"
        component={DocumentMatchScreen}
      />
      <Stack.Screen name="DocumentPickup" component={DocumentPickupScreen} />
      <Stack.Screen
        name="DocumentReturnedDetails"
        component={DocumentReturnedDetails}
      />
      <Stack.Screen name="ChatList" component={ChatListScreen} />
      <Stack.Screen name="ChatScreen" component={ChatScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen
        name="NotificationSettings"
        component={NotificationSettings}
      />
      <Stack.Screen name="PrivacyTerms" component={PrivacyTerms} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
    </Stack.Navigator>
  );
}
