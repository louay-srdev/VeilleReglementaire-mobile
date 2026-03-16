import React from 'react';
import { View, StyleSheet } from 'react-native';
import { 
  LayoutDashboard, 
  Database, 
  ClipboardList, 
  User 
} from 'lucide-react-native';

interface TabIconProps {
  name: string;
  focused: boolean;
  color: string;
  size: number;
}

const iconMap: { [key: string]: React.ComponentType<any> } = {
  Dashboard: LayoutDashboard,
  RegulatoryDatabase: Database,
  ActionPlan: ClipboardList,
  Profile: User,
};

export default function TabIcon({ name, focused, color, size }: TabIconProps) {
  const IconComponent = iconMap[name];

  if (!IconComponent) {
    return null;
  }

  return (
    <View style={styles.container}>
      <IconComponent 
        size={size} 
        color={color}
        strokeWidth={2}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
