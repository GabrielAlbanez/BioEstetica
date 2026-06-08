// src/navigation/AppNavigator.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import LoginScreen from '../screens/auth/LoginScreen';
import CadastroScreen from '../screens/auth/CadastroScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import HomeScreen from '../screens/app/HomeScreen';
import AgendamentoScreen from '../screens/app/AgendamentoScreen';
import PerfilScreen from '../screens/app/PerfilScreen';
import DashboardProfissionalScreen from '../screens/app/DashboardProfissionalScreen';
import useAppStore from '../store/AppContext';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { TAB_BAR } from '../constants/layout';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TABS = [
  { name: 'Home', label: 'Início', emoji: '🏠' },
  { name: 'Agendar', label: 'Agendar', emoji: '📅' },
  { name: 'Dashboard', label: 'Painel', emoji: '📊' },
  { name: 'Perfil', label: 'Perfil', emoji: '👤' },
];

const TabIcon = ({ emoji, label, focused }) => (
  <View style={styles.tabIconWrapper}>
    <Text style={[styles.tabEmoji, { opacity: focused ? 1 : 0.6 }]}>{emoji}</Text>
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    {focused && <View style={styles.tabDot} />}
  </View>
);

function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,
        tabBarIconStyle: styles.tabBarIcon,
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ 
          tabBarIcon: ({ focused }) => <TabIcon emoji={TABS[0].emoji} label={TABS[0].label} focused={focused} />
        }} 
      />
      <Tab.Screen 
        name="Agendar" 
        component={AgendamentoScreen} 
        options={{ 
          tabBarIcon: ({ focused }) => <TabIcon emoji={TABS[1].emoji} label={TABS[1].label} focused={focused} />
        }} 
      />
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardProfissionalScreen} 
        options={{ 
          tabBarIcon: ({ focused }) => <TabIcon emoji={TABS[2].emoji} label={TABS[2].label} focused={focused} />
        }} 
      />
      <Tab.Screen 
        name="Perfil" 
        component={PerfilScreen} 
        options={{ 
          tabBarIcon: ({ focused }) => <TabIcon emoji={TABS[3].emoji} label={TABS[3].label} focused={focused} />
        }} 
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, carregando } = useAppStore();

  if (carregando) {
    return (
      <View style={styles.splashContainer}>
        <Text style={styles.splashText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ 
          headerShown: false, 
          animationEnabled: true,
          cardStyle: { backgroundColor: COLORS.blush }
        }}
      >
        {!isAuthenticated ? (
          <Stack.Group screenOptions={{ animationEnabled: false }}>
            <Stack.Screen 
              name="Login" 
              component={LoginScreen} 
              options={{ animationEnabled: false }}
            />
            <Stack.Screen 
              name="Cadastro" 
              component={CadastroScreen}
              options={{ animationEnabled: true }}
            />
            <Stack.Screen 
              name="ForgotPassword" 
              component={ForgotPasswordScreen}
              options={{ animationEnabled: true }}
            />
          </Stack.Group>
        ) : (
          <Stack.Screen 
            name="MainApp" 
            component={MainTabNavigator}
            options={{ animationEnabled: false }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: TAB_BAR.BOTTOM,
    left: TAB_BAR.HORIZONTAL,
    right: TAB_BAR.HORIZONTAL,
    height: TAB_BAR.HEIGHT,
    borderRadius: TAB_BAR.HEIGHT / 2,
    backgroundColor: COLORS.white,
    borderTopWidth: 0,
    paddingHorizontal: 12,
    paddingTop: 0,
    paddingBottom: 0,
    shadowColor: COLORS.roseGold,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 12,
  },
  tabBarItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 0,
    marginVertical: 0,
  },
  tabBarIcon: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 0,
    marginBottom: 0,
  },
  tabIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    width: '100%',
  },
  tabEmoji: { fontSize: 20 },
  tabLabel: { fontSize: FONTS.xs, color: COLORS.gray, fontWeight: FONTS.regular },
  tabLabelActive: { color: COLORS.roseGold, fontWeight: FONTS.semiBold },
  tabDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.roseGold, marginTop: 1 },
  splashContainer: { flex: 1, backgroundColor: COLORS.blush, justifyContent: 'center', alignItems: 'center' },
  splashText: { color: COLORS.dark, fontSize: FONTS.lg, fontWeight: FONTS.semiBold },
});
