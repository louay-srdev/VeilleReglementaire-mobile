import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { selectUser } from '../src/store/authSlice';
import DashboardScreen from '../screens/DashboardScreen';
import RegulatoryDatabaseScreen from '../screens/RegulatoryDatabaseScreen';
import ActionPlanScreen from '../screens/ActionPlanScreen';
import ProfileScreen from '../screens/ProfileScreen';
import TabIcon from '../components/TabIcon';

export type TabParamList = {
  Dashboard: undefined;
  RegulatoryDatabase: undefined;
  ActionPlan: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

const PRIMARY = '#2563eb';
const SECONDARY = '#64748b';
const BACKGROUND = '#ffffff';
const ACTIVE_TINT = '#2563eb';
const INACTIVE_TINT = '#94a3b8';

export default function TabNavigator() {
  const user = useSelector(selectUser);
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => (
          <TabIcon 
            name={route.name} 
            focused={focused} 
            color={color} 
            size={size} 
          />
        ),
        tabBarActiveTintColor: ACTIVE_TINT,
        tabBarInactiveTintColor: INACTIVE_TINT,
        tabBarStyle: {
          backgroundColor: BACKGROUND,
          borderTopWidth: 0,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          height: 90,
          paddingTop: 8,
          paddingBottom: 8 + insets.bottom,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          marginTop: 4,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Tableau de bord',
        }}
      />
      <Tab.Screen
        name="RegulatoryDatabase"
        component={RegulatoryDatabaseScreen}
        options={{
          title: 'Base de données',
        }}
      />
      <Tab.Screen
        name="ActionPlan"
        component={ActionPlanScreen}
        options={{
          title: 'Plan d\'actions',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profil',
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
});
