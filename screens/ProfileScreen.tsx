import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { RootStackParamList } from '../navigation/AppNavigator';
import { selectUser, selectDomain, updateUser, logout } from '../src/store/authSlice';
import { useGetProfileQuery } from '../src/api/apiSlice';
import { Domain } from '../src/types/api.types';
import DomainSelector from '../components/DomainSelector';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

const PRIMARY = '#2563eb';

const ROLE_LABELS: Record<string, string> = {
  ADMIN_CYRUS: 'Administrateur Cyrus',
  CLIENT_USER: 'Utilisateur client',
};

export default function ProfileScreen({ navigation }: Props) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const currentDomain = useSelector(selectDomain);
  const { data: profile, isLoading, refetch, isFetching } = useGetProfileQuery();

  const displayName =
    profile?.fullName || user?.fullName || profile?.email?.split('@')[0] || 'Utilisateur';
  const email = profile?.email ?? user?.email ?? '';
  const phone = profile?.phone ?? '—';
  const roleLabel = profile?.role ? ROLE_LABELS[profile.role] ?? profile.role : 'ROLE';
  const company = profile?.client?.companyName ?? 'COMPANY NAME';
  const domain = profile?.domain ?? currentDomain;

  const handleDomainChange = (newDomain: Domain | null) => {
    console.log('🔄 Domain Changed:', {
      oldDomain: domain,
      newDomain,
      userEmail: email,
    });
    dispatch(updateUser({ domain: newDomain }));
  };

  const handleLogout = () => {
    dispatch(logout());
  };


  if (isLoading && !profile) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={PRIMARY} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={isFetching && !!profile} onRefresh={refetch} />
          }
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Profil utilisateur</Text>
            <Text style={styles.headerSubtitle}>
              Informations de votre compte.
            </Text>
          </View>


          <View style={styles.profilePictureContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
            </View>
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.role}>{roleLabel}</Text>
            <Text style={styles.company}>{company}</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Informations personnelles</Text>
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Nom complet</Text>
                <Text style={styles.fieldValue}>{profile?.fullName || 'Non renseigné'}</Text>
              </View>
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>E-mail</Text>
                <Text style={styles.fieldValue}>{email}</Text>
              </View>
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Téléphone</Text>
                <Text style={styles.fieldValue}>{phone}</Text>
              </View>
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Société</Text>
                <Text style={styles.fieldValue}>{company}</Text>
              </View>
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Domaine d'application</Text>
                <DomainSelector
                  value={domain}
                  onSelect={handleDomainChange}
                />
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Sécurité du compte</Text>
              <TouchableOpacity
                style={styles.actionItem}
                onPress={() => navigation.navigate('ChangePassword')}
              >
                <View>
                  <Text style={styles.actionItemText}>Changer mon mot de passe</Text>
                  <Text style={styles.actionItemDescription}>
                    Mettez à jour le mot de passe d'accès à la plateforme.
                  </Text>
                </View>
                <Text style={styles.actionItemArrow}>→</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionItem, styles.logoutItem]}
                onPress={handleLogout}
              >
                <View>
                  <Text style={[styles.actionItemText, styles.dangerText]}>
                    Se déconnecter
                  </Text>
                  <Text style={styles.actionItemDescription}>
                    Fermer la session en cours sur cet appareil.
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0b1120' },
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 90 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 4 },
  headerSubtitle: { fontSize: 13, color: '#6b7280' },
  navContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  navItem: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  navItemActive: { borderBottomWidth: 2, borderBottomColor: PRIMARY },
  navItemText: { fontSize: 13, color: '#4b5563', fontWeight: '500' },
  navItemTextActive: { color: PRIMARY, fontWeight: '600' },
  profilePictureContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 40, fontWeight: '700', color: '#ffffff' },
  name: { fontSize: 18, fontWeight: '600', color: '#111827' },
  role: { fontSize: 14, color: '#4b5563', marginTop: 2 },
  company: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  content: { padding: 20 },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 12 },
  fieldContainer: { marginBottom: 12 },
  fieldLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldValue: { fontSize: 14, color: '#111827', fontWeight: '500' },
  actionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  logoutItem: { marginTop: 8 },
  actionItemText: { fontSize: 14, color: '#111827', fontWeight: '500' },
  actionItemDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
    maxWidth: 260,
  },
  actionItemArrow: { fontSize: 18, color: '#9ca3af', marginLeft: 8 },
  dangerText: { color: '#b91c1c' },
});
