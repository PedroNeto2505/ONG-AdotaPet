import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../styles/theme';

import HomeScreen from '../screens/HomeScreen';
import DetalhesPetScreen from '../screens/DetalhesPetScreen';
import CadastroPetScreen from '../screens/CadastroPetScreen';
import ListaOngsScreen from '../screens/ListaOngsScreen';
import FormOngScreen from '../screens/FormOngScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700', fontSize: 18 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'AdotaPet' }}
        />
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
        <Stack.Screen
          name="ListaOngs"
          component={ListaOngsScreen}
          options={{ title: 'ONGs' }}
        />
        <Stack.Screen
          name="FormOng"
          component={FormOngScreen}
          options={{ title: 'Dados da ONG' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}