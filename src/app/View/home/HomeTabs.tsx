import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

// === Telas ===
import HomeScreen from './homeScreen';
import NotificationScreen from '../notifications/notificationsScreen';
import ProfileScreen from '../profile/profileScreeen';
import NotificationBadge from '../notifications/NotificationBadge';
import DocumentListScreen from '../document/documentListScreen'; // 🔹 Nome padronizado

const Tab = createBottomTabNavigator();

export default function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#0A57CC',
        tabBarInactiveTintColor: '#777',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      {/* 🏠 Início */}
      <Tab.Screen
        name="Início"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          ),
        }}
      />

      {/* 📁 Minhas Ocorrências */}
      <Tab.Screen
        name="Minhas Ocorrências"
        component={DocumentListScreen} // 🔹 Usa a mesma tela que já tem filtros
        initialParams={{ isMyReports: true }} // ✅ Corrigido para ativar filtros
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="folder-open-outline" color={color} size={size} />
          ),
        }}
      />

      {/* 🔔 Notificações */}
      <Tab.Screen
        name="Notificações"
        component={NotificationScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="notifications-outline" color={color} size={size} />
              <NotificationBadge />
            </View>
          ),
        }}
      />

      {/* 👤 Perfil */}
      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
