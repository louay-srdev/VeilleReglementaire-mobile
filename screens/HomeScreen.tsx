import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, keyof RootStackParamList>;

export default function HomeScreen({ navigation }: Props) {
  const { state, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    // Root navigator will automatically switch to auth stack
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.greeting}>Hello, Admin</Text>
        <Text style={styles.subtitle}>
          You are logged in as {state.adminEmail}.
        </Text>

        <View style={styles.cardRow}>
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Dashboard')}
            activeOpacity={0.85}
          >
            <Text style={styles.cardTitle}>Dashboard</Text>
            <Text style={styles.cardDescription}>
              View progress, stats, and quick actions.
            </Text>
            <Text style={styles.cardLink}>Open Dashboard →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardRow}>
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.85}
          >
            <Text style={styles.cardTitle}>Profile</Text>
            <Text style={styles.cardDescription}>
              Manage your profile and account settings.
            </Text>
            <Text style={styles.cardLink}>Open Profile →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardRow}>
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('ChangePassword')}
            activeOpacity={0.85}
          >
            <Text style={styles.cardTitle}>Change Password</Text>
            <Text style={styles.cardDescription}>
              Update the admin password for this app.
            </Text>
            <Text style={styles.cardLink}>Update Password →</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  container: {
    flex: 1,
    padding: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 24,
  },
  cardRow: {
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 8,
  },
  cardLink: {
    fontSize: 14,
    color: '#60a5fa',
    fontWeight: '600',
  },
  logoutButton: {
    marginTop: 'auto',
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#f97373',
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 15,
    color: '#fecaca',
    fontWeight: '600',
  },
});