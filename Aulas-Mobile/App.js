import React from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import DetalhePetScreen from './src/screens/DetalhePetScreen';

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F5F7FA' }}>
      <StatusBar barStyle="dark-content" />
      <DetalhePetScreen petIdTeste="58aaf091-a4d4-43f6-aac2-b79da1a2fd06" />
    </SafeAreaView>
  );
}