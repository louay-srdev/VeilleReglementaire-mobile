import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { RootStackParamList } from '../navigation/AppNavigator';
import { selectUser, selectClientId } from '../src/store/authSlice';
import {
  useGetActionPlansByClientQuery,
  useGetClientApplicableComplianceQuery,
} from '../src/api/apiSlice';
import type { ActionStatus } from '../src/types/api.types';

type Props = NativeStackScreenProps<RootStackParamList, 'ActionPlan'>;

const PRIMARY = '#2563eb';

const STATUS_LABELS: Record<ActionStatus, string> = {
  A_FAIRE: 'À faire',
  EN_COURS: 'En cours',
  REALISEE: 'Réalisée',
  EN_RETARD: 'En retard',
};

function statusStyle(status: ActionStatus): { bg: string; color: string } {
  switch (status) {
    case 'A_FAIRE':
      return { bg: '#e5e7eb', color: '#374151' };
    case 'EN_COURS':
      return { bg: '#dbeafe', color: '#1d4ed8' };
    case 'REALISEE':
      return { bg: '#dcfce7', color: '#166534' };
    case 'EN_RETARD':
      return { bg: '#fee2e2', color: '#b91c1c' };
    default:
      return { bg: '#e5e7eb', color: '#374151' };
  }
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default function ActionPlanScreen({ navigation }: Props) {
  const user = useSelector(selectUser);
  const clientId = useSelector(selectClientId);

  const {
    data: actions = [],
    isLoading,
    isFetching,
    refetch,
    isError,
  } = useGetActionPlansByClientQuery(clientId!, { skip: !clientId });

  const { data: complianceList = [] } = useGetClientApplicableComplianceQuery(
    clientId!,
    { skip: !clientId },
  );

  if (!clientId) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Plan d'actions</Text>
            <Text style={styles.headerSubtitle}>
              Réservé aux utilisateurs rattachés à un client.
            </Text>
          </View>
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Aucun client associé</Text>
            <Text style={styles.emptyText}>
              Votre compte n'est pas rattaché à un client. Contactez l'administrateur.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading && actions.length === 0) {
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
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isFetching && actions.length > 0} onRefresh={refetch} />
          }
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Plan d'actions</Text>
            <Text style={styles.headerSubtitle}>
              Pilotez vos actions de conformité et suivez leur avancement.
            </Text>
          </View>


          {isError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>
                Erreur lors du chargement. Tire pour actualiser.
              </Text>
            </View>
          )}

          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, { flex: 2 }]}>Action</Text>
            <Text style={[styles.tableHeaderText, { flex: 1 }]}>Échéance</Text>
            <Text style={[styles.tableHeaderText, { flex: 1 }]}>Responsable</Text>
            <Text style={[styles.tableHeaderText, { flex: 1 }]}>Statut</Text>
          </View>

          {actions.map((item) => {
            const st = statusStyle(item.status);
            return (
              <View key={item.id} style={styles.rowCard}>
                <View style={{ flex: 2 }}>
                  <Text style={styles.actionTitle}>{item.description}</Text>
                  <Text style={styles.actionRegulation}>
                    {item.compliance?.regulation?.title ?? '—'}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cellLabel}>Échéance</Text>
                  <Text style={styles.cellValue}>{formatDate(item.targetDate)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cellLabel}>Responsable</Text>
                  <Text style={styles.cellValue}>
                    {item.responsibleUser?.fullName ?? item.responsibleUser?.email ?? '—'}
                  </Text>
                </View>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text style={styles.cellLabel}>Statut</Text>
                  <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
                    <Text style={[styles.statusBadgeText, { color: st.color }]}>
                      {STATUS_LABELS[item.status]}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}

          {actions.length === 0 && !isLoading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Aucune action définie</Text>
              <Text style={styles.emptyText}>
                Les actions de conformité apparaîtront ici une fois créées.
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0b1120' },
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 90 },
  header: { marginBottom: 16 },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#111827', marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: '#6b7280' },
  navContainer: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  navItem: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  navItemActive: { borderBottomWidth: 2, borderBottomColor: PRIMARY },
  navItemText: { fontSize: 13, color: '#4b5563', fontWeight: '500' },
  navItemTextActive: { color: PRIMARY, fontWeight: '600' },
  errorBanner: {
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  errorText: { fontSize: 13, color: '#b91c1c' },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 4,
  },
  tableHeaderText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  rowCard: {
    flexDirection: 'row',
    padding: 12,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  actionTitle: { fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 2 },
  actionRegulation: { fontSize: 12, color: '#6b7280' },
  cellLabel: { fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 2 },
  cellValue: { fontSize: 12, color: '#111827' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginTop: 2 },
  statusBadgeText: { fontSize: 11, fontWeight: '600' },
  emptyState: { paddingVertical: 32, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 4 },
  emptyText: { fontSize: 13, color: '#6b7280', textAlign: 'center' },
});
