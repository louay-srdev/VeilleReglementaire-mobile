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
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { PieChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { selectUser, selectDomain } from '../src/store/authSlice';
import { useGetDashboardStatsQuery } from '../src/api/apiSlice';
import { Typography } from '../theme/typography';
import { Domain } from '../src/types/api.types';
import type { TabParamList } from '../navigation/TabNavigator';

const PRIMARY = '#2563eb';

const DOMAIN_LABELS: Record<Domain, string> = {
  QUALITE: 'Qualité',
  SECURITE: 'Sécurité',
  ENVIRONNEMENT: 'Environnement',
  SST: 'Santé et Sécurité au travail',
};
const chartConfig = {
  backgroundColor: '#ffffff',
  backgroundGradientFrom: '#f8fafc',
  backgroundGradientTo: '#f1f5f9',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(15, 23, 42, ${opacity})`,
};

export default function DashboardScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const user = useSelector(selectUser);
  const userDomain = useSelector(selectDomain);
  const clientId = user?.clientId ?? undefined;
  
  console.log('📊 Dashboard Loading:', {
    userEmail: user?.email,
    userDomain,
    clientId,
  });

  const {
    data: stats,
    isLoading,
    isFetching,
    refetch,
  } = useGetDashboardStatsQuery({ 
    clientId, 
    domain: userDomain || undefined 
  });

  const email = user?.email ?? '';
  const fullName = user?.fullName || '';
  const displayName = fullName || email.split('@')[0] || 'Utilisateur';

  const pieData = stats
    ? [
        { name: 'À faire', count: stats.actionsByStatus.A_FAIRE, color: '#94a3b8' },
        { name: 'En cours', count: stats.actionsByStatus.EN_COURS, color: '#3b82f6' },
        { name: 'Réalisée', count: stats.actionsByStatus.REALISEE, color: '#22c55e' },
        { name: 'En retard', count: stats.actionsByStatus.EN_RETARD, color: '#ef4444' },
      ].filter((d) => d.count > 0)
    : [];

  const ProgressBar = ({ value }: { value: number }) => (
    <View style={styles.progressBarBackground}>
      <View style={[styles.progressBarFill, { width: `${Math.min(100, value)}%` }]} />
    </View>
  );

  if (isLoading && !stats) {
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
            <RefreshControl refreshing={isFetching && !!stats} onRefresh={refetch} />
          }
        >
          <View style={styles.header}>
            <View>
              <Text style={[styles.greeting, Typography.textStyles.bodyLarge]}>Bonjour,</Text>
              <Text style={[styles.title, Typography.textStyles.h3]}>Vue d'ensemble conformité</Text>
              <Text style={[styles.subtitle, Typography.textStyles.body]}>
                Connecté en tant que {displayName}
              </Text>
              {userDomain && (
                <View style={styles.domainIndicator}>
                  <Text style={styles.domainIndicatorText}>
                    {DOMAIN_LABELS[userDomain]}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.profileButton}>
              <Text style={styles.profileInitial}>
                {displayName.charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Indicateurs clés</Text>
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Taux de conformité</Text>
                <Text style={styles.kpiValue}>
                  {stats?.complianceRate ?? 0}
                  <Text style={styles.kpiUnit}>%</Text>
                </Text>
                <ProgressBar value={stats?.complianceRate ?? 0} />
                <Text style={styles.kpiHelper}>
                  {stats?.totalApplicable ?? 0} texte(s) applicable(s),{' '}
                  {stats?.conformes ?? 0} conforme(s).
                </Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Actions en retard</Text>
                <Text style={styles.kpiValue}>
                  {stats?.actionsByStatus.EN_RETARD ?? 0}
                </Text>
                <Text style={styles.kpiTagLate}>À traiter en priorité</Text>
                <Text style={styles.kpiHelper}>
                  Priorisez les actions en rouge dans votre plan.
                </Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Efficacité des actions</Text>
                <Text style={styles.kpiValue}>
                  {stats?.efficiencyRate ?? 0}
                  <Text style={styles.kpiUnit}>%</Text>
                </Text>
                <Text style={styles.kpiHelper}>
                  Actions réalisées avec mesure d'efficacité renseignée.
                </Text>
              </View>
            </View>
          </View>

          {pieData.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Répartition des actions par statut</Text>
              <View style={styles.chartCard}>
                <PieChart
                  data={pieData.map((d) => ({ name: d.name, population: d.count, color: d.color }))}
                  width={Dimensions.get('window').width - 56}
                  height={180}
                  chartConfig={chartConfig}
                  accessor="population"
                  backgroundColor="transparent"
                  paddingLeft="0"
                  absolute
                />
              </View>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Raccourcis</Text>
            <View style={styles.card}>
              <TouchableOpacity
                onPress={() => navigation.navigate('RegulatoryDatabase')}
                style={styles.linkRow}
              >
                <Text style={styles.link}>Base réglementaire →</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('ActionPlan')}
                style={styles.linkRow}
              >
                <Text style={styles.link}>Plan d'actions →</Text>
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
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 90 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  greeting: { fontSize: 14, color: '#6b7280', marginBottom: 2 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  domainIndicator: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  domainIndicatorText: {
    fontSize: 11,
    color: '#2563eb',
    fontWeight: '600',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: { fontSize: 18, fontWeight: '700', color: PRIMARY },
  navContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  navItem: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  navItemActive: { borderBottomWidth: 2, borderBottomColor: PRIMARY },
  navItemText: { fontSize: 13, color: '#4b5563', fontWeight: '500' },
  navItemTextActive: { color: PRIMARY, fontWeight: '600' },
  section: { paddingHorizontal: 20, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 12 },
  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kpiCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  kpiLabel: {
    fontSize: 12,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  kpiValue: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 4 },
  kpiUnit: { fontSize: 14, fontWeight: '500', color: '#6b7280' },
  kpiHelper: { fontSize: 11, color: '#9ca3af', marginTop: 6 },
  kpiTagLate: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#fef2f2',
    fontSize: 11,
    color: '#b91c1c',
    fontWeight: '600',
  },
  progressBarBackground: {
    marginTop: 4,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: PRIMARY,
    borderRadius: 999,
  },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  linkRow: { paddingVertical: 8 },
  link: { fontSize: 13, color: PRIMARY, fontWeight: '500' },
});
