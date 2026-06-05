import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { mobileApi } from '../../services/api';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

const SPECIES_EMOJI: Record<string, string> = {
  DOG: '🐕', CAT: '🐈', BIRD: '🦜', RABBIT: '🐇', RODENT: '🐹', REPTILE: '🦎', OTHER: '🐾',
};

const SIZE_LABEL: Record<string, string> = {
  MINI: 'Mini', SMALL: 'Pequeno', MEDIUM: 'Médio', LARGE: 'Grande', GIANT: 'Gigante',
};

export default function PetsScreen() {
  const router = useRouter();
  const [pets, setPets] = useState<any[]>([]);
  const [balances, setBalances] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPets = useCallback(async () => {
    try {
      const res = await mobileApi.get<{ data: any[] }>('/pets/mine/list');
      setPets(res.data);

      const bals: Record<string, any> = {};
      for (const pet of res.data) {
        const balRes = await mobileApi.get<{ data: any }>(`/points/balance/${pet.id}`);
        bals[pet.id] = balRes.data;
      }
      setBalances(bals);
    } catch { /* silent */ }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchPets(); }, [fetchPets]);

  if (loading) {
    return <View style={styles.loader}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Text style={styles.title}>Meus Pets</Text>
        <Text style={styles.subtitle}>{pets.length} {pets.length === 1 ? 'pet cadastrado' : 'pets cadastrados'}</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchPets(); }} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {pets.map((pet) => {
          const bal = balances[pet.id];
          const activeContract = pet.contracts?.[0];

          return (
            <TouchableOpacity
              key={pet.id}
              style={styles.petCard}
              onPress={() => router.push(`/pet/${pet.id}` as any)}
              activeOpacity={0.85}
            >
              {/* Header */}
              <View style={styles.petHeader}>
                <View style={styles.petAvatarContainer}>
                  <Text style={styles.petAvatarEmoji}>{SPECIES_EMOJI[pet.species] ?? '🐾'}</Text>
                </View>
                <View style={styles.petInfo}>
                  <Text style={styles.petName}>{pet.name}</Text>
                  <Text style={styles.petBreed}>{pet.breed ?? 'Sem raça definida'} · {SIZE_LABEL[pet.size] ?? '—'}</Text>
                </View>
                {activeContract && (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>Ativo</Text>
                  </View>
                )}
              </View>

              {/* Balance */}
              <View style={styles.balanceRow}>
                <View style={styles.balanceItem}>
                  <Text style={styles.balanceValue}>{(bal?.available ?? 0).toLocaleString('pt-BR')}</Text>
                  <Text style={styles.balanceLabel}>Pontos disponíveis</Text>
                </View>
                <View style={styles.balanceDivider} />
                <View style={styles.balanceItem}>
                  <Text style={[styles.balanceValue, { color: COLORS.gold }]}>{(bal?.reserve ?? 0).toLocaleString('pt-BR')}</Text>
                  <Text style={styles.balanceLabel}>Fundo de reserva</Text>
                </View>
              </View>

              {/* Contract info */}
              {activeContract && (
                <View style={styles.contractInfo}>
                  <Ionicons name="calendar-outline" size={13} color={COLORS.textMuted} />
                  <Text style={styles.contractText}>
                    Contrato válido até {new Date(activeContract.endDate).toLocaleDateString('pt-BR')}
                  </Text>
                </View>
              )}

              {/* CTA */}
              <View style={styles.petCta}>
                <Text style={styles.petCtaText}>Ver detalhes</Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
              </View>
            </TouchableOpacity>
          );
        })}

        {pets.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🐾</Text>
            <Text style={styles.emptyTitle}>Nenhum pet cadastrado</Text>
            <Text style={styles.emptySubtitle}>Entre em contato com a clínica para cadastrar seus pets.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.lg, backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  scroll: { flex: 1 },
  content: { padding: SPACING.lg, gap: SPACING.md },
  petCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.xl, padding: SPACING.lg, ...SHADOWS.card },
  petHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.lg },
  petAvatarContainer: { width: 56, height: 56, borderRadius: 18, backgroundColor: COLORS.muted, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  petAvatarEmoji: { fontSize: 32 },
  petInfo: { flex: 1 },
  petName: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  petBreed: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  activeBadge: { backgroundColor: COLORS.successLight, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  activeBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.success },
  balanceRow: { flexDirection: 'row', backgroundColor: COLORS.muted, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md },
  balanceItem: { flex: 1, alignItems: 'center' },
  balanceDivider: { width: 1, backgroundColor: COLORS.border, marginHorizontal: SPACING.md },
  balanceValue: { fontSize: 22, fontWeight: '800', color: COLORS.primary, letterSpacing: -0.5 },
  balanceLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  contractInfo: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.md },
  contractText: { fontSize: 12, color: COLORS.textMuted },
  petCta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  petCtaText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: SPACING.xxl },
  emptyEmoji: { fontSize: 60, marginBottom: SPACING.md },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.sm },
  emptySubtitle: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', paddingHorizontal: SPACING.xl },
});
