// src/app/App.tsx
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import AppNavigator from './src/app/navigation/appNavigation'; 
import "./src/app/styles/global.css"
import 'react-native-gesture-handler';
export default function App() {
  return (
    <View style={styles.container}>
      {/* Navegação do app */}
      <AppNavigator />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
