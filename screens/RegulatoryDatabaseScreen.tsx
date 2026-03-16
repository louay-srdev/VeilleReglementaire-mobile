import React, { useState, useMemo } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { RootStackParamList } from '../navigation/AppNavigator';
import { selectDomain } from '../src/store/authSlice';
import { useGetRegulationsQuery } from '../src/api/apiSlice';
import type { RegType, RiskLevel, Domain } from '../src/types/api.types';

type Props = NativeStackScreenProps<RootStackParamList, 'RegulatoryDatabase'>;

const PRIMARY = '#2563eb';

const REG_TYPE_LABELS: Record<RegType, string> = {
  LOI: 'Loi',
  DECRET: 'Décret',
  ARRETE: 'Arrêté',
};

const DOMAIN_LABELS: Record<Domain, string> = {
  QUALITE: 'Qualité',
  SECURITE: 'Sécurité',
  ENVIRONNEMENT: 'Environnement',
  SST: 'Santé et Sécurité au travail',
};

const RISK_LABELS: Record<RiskLevel, string> = {
  FAIBLE: 'Faible',
  MOYEN: 'Modéré',
  CRITIQUE: 'Critique',
};

const riskBadgeStyle = (risk: RiskLevel) => {
  switch (risk) {
    case 'CRITIQUE':
      return { backgroundColor: '#fee2e2', color: '#b91c1c' };
    case 'MOYEN':
      return { backgroundColor: '#fef3c7', color: '#92400e' };
    case 'FAIBLE':
      return { backgroundColor: '#dcfce7', color: '#166534' };
    default:
      return { backgroundColor: '#e5e7eb', color: '#374151' };
  };
};

export default function RegulatoryDatabaseScreen({ navigation }: Props) {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<RegType | 'ALL'>('ALL');
  const [selectedRisk, setSelectedRisk] = useState<RiskLevel | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const userDomain = useSelector(selectDomain);

  const queryParams = useMemo(
    () => {
      const params = {
        search: search.trim() || undefined,
        type: selectedType === 'ALL' ? undefined : selectedType,
        riskLevel: selectedRisk === 'ALL' ? undefined : selectedRisk,
        domain: userDomain || undefined,
        page,
        limit: 20,
      };
      console.log('🔍 Database Query Params:', params);
      return params;
    },
    [search, selectedType, selectedRisk, userDomain, page],
  );

  const {
    data,
    isLoading,
    isFetching,
    refetch,
    isError,
    error,
  } = useGetRegulationsQuery(queryParams);

  const regulations = data?.data ?? [];
  const meta = data?.meta;

  const renderFilterChips = () => (
    <View style={styles.filtersWrapper}>
      <Text style={styles.filtersTitle}>Type</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {(['ALL', 'LOI', 'DECRET', 'ARRETE'] as const).map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.filterChip,
              selectedType === item && styles.filterChipActive,
            ]}
            onPress={() => setSelectedType(item)}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedType === item && styles.filterChipTextActive,
              ]}
            >
              {item === 'ALL' ? 'Tous' : REG_TYPE_LABELS[item]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <Text style={styles.filtersTitle}>Niveau de risque</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {(['ALL', 'FAIBLE', 'MOYEN', 'CRITIQUE'] as const).map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.filterChip,
              selectedRisk === item && styles.filterChipActive,
            ]}
            onPress={() => setSelectedRisk(item)}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedRisk === item && styles.filterChipTextActive,
              ]}
            >
              {item === 'ALL' ? 'Tous' : RISK_LABELS[item]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  if (isLoading && !data) {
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
            <RefreshControl refreshing={isFetching && !!data} onRefresh={refetch} />
          }
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Base de données réglementaires</Text>
            <Text style={styles.headerSubtitle}>
              Recherchez, filtrez et consultez les textes applicables.
            </Text>
            {userDomain && (
              <View style={styles.domainIndicator}>
                <Text style={styles.domainIndicatorText}>
                  Filtré par : {DOMAIN_LABELS[userDomain]}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.searchCard}>
            <Text style={styles.sectionTitle}>Recherche</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher un texte, une référence…"
              placeholderTextColor="#9ca3af"
              value={search}
              onChangeText={setSearch}
            />
            {renderFilterChips()}
          </View>

          {isError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>
                Erreur lors du chargement. Vérifiez votre connexion et tirez pour actualiser.
              </Text>
            </View>
          )}

          <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>
              Résultats {meta ? `(${meta.total})` : ''}
            </Text>
          </View>

          {regulations.map((doc) => {
            const badge = riskBadgeStyle(doc.riskLevel);
            const pubDate = doc.publicationDate
              ? new Date(doc.publicationDate).toLocaleDateString('fr-FR')
              : '—';
            return (
              <View key={doc.id} style={styles.docCard}>
                <View style={styles.docHeader}>
                  <Text style={styles.docTitle}>{doc.title}</Text>
                  <View
                    style={[
                      styles.riskBadge,
                      { backgroundColor: badge.backgroundColor },
                    ]}
                  >
                    <Text style={[styles.riskBadgeText, { color: badge.color }]}>
                      {RISK_LABELS[doc.riskLevel]}
                    </Text>
                  </View>
                </View>
                <View style={styles.docMetaRow}>
                  <Text style={styles.docMeta}>
                    {doc.ministry ?? '—'}
                  </Text>
                  <Text style={styles.docMetaSeparator}>•</Text>
                  <Text style={styles.docMeta}>
                    {REG_TYPE_LABELS[doc.type]}
                  </Text>
                  <Text style={styles.docMetaSeparator}>•</Text>
                  <Text style={styles.docMeta}>MAJ {pubDate}</Text>
                </View>
                {doc.summary ? (
                  <Text style={styles.docSummary} numberOfLines={2}>
                    {doc.summary}
                  </Text>
                ) : null}
              </View>
            );
          })}

          {regulations.length === 0 && !isLoading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Aucun document trouvé</Text>
              <Text style={styles.emptyText}>
                Ajustez vos filtres ou votre recherche.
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
  headerSubtitle: { fontSize: 14, color: '#6b7280', marginBottom: 8 },
  domainIndicator: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  domainIndicatorText: {
    fontSize: 12,
    color: '#2563eb',
    fontWeight: '600',
  },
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
  searchCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 12 },
  searchInput: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#f9fafb',
  },
  filtersWrapper: { marginTop: 12 },
  filtersTitle: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  filtersRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  filterChipActive: { backgroundColor: '#eff6ff', borderColor: PRIMARY },
  filterChipText: { fontSize: 12, color: '#4b5563' },
  filterChipTextActive: { color: PRIMARY, fontWeight: '600' },
  errorBanner: {
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  errorText: { fontSize: 13, color: '#b91c1c' },
  listHeader: { marginBottom: 8 },
  docCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  docHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  docTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: '#111827', marginRight: 8 },
  riskBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  riskBadgeText: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  docMetaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  docMeta: { fontSize: 12, color: '#6b7280' },
  docMetaSeparator: { marginHorizontal: 6, fontSize: 12, color: '#9ca3af' },
  docSummary: { fontSize: 12, color: '#6b7280', fontStyle: 'italic' },
  emptyState: { paddingVertical: 32, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 4 },
  emptyText: { fontSize: 13, color: '#6b7280', textAlign: 'center' },
});
