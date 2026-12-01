import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import DetalhesPetScreen from '../screens/DetalhesPetScreen';
import CadastroPetScreen from '../screens/CadastroPetScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'AdotaPet' }} />
        <Stack.Screen
          name="DetalhesPet"
          component={DetalhesPetScreen}
          options={{ title: 'Detalhes do Pet' }}
        />
        <Stack.Screen
          name="CadastroPet"
          component={CadastroPetScreen}
          options={{ title: 'Cadastrar Pet' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}