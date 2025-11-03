import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, View } from 'react-native';
import FlashMessage from 'react-native-flash-message';
import AppNavigator from './src/app/navigation/appNavigation';
import 'react-native-gesture-handler';
import { NotificationProvider } from './src/app/context/NotificationContext';

export default function App() {
  return (
    <NotificationProvider>
      <NavigationContainer>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.container}>
            <AppNavigator />
            <FlashMessage position="center" />
            <StatusBar style="auto" />
          </View>
        </SafeAreaView>
      </NavigationContainer>
    </NotificationProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { flex: 1, backgroundColor: '#FFFFFF' },
});
