import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/auth.store';
import { mobileApi } from '../../services/api';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

interface ProfileData {
  name: string;
  pets: Array<{
    id: string;
    name: string;
    species: string;
    reserveFund: { totalReserve: number } | null;
    contracts: Array<{ endDate: string; plan: { name: string } }>;
  }>;
}

interface Balance {
  available: number;
  reserve: number;
  total: number;
}

function PointsCard({
  label, value, color, icon, small = false,
}: {
  label: string; value: number; color: string; icon: string; small?: boolean;
}) {
  return (
    <View style={[styles.pointsCard, small && styles.pointsCardSmall, { borderLeftColor: color }]}>
      <View style={[styles.pointsCardIcon, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon as any} size={small ? 18 : 22} color={color} />
      </View>
      <Text style={[styles.pointsValue, small && styles.pointsValueSmall]}>
        {value.toLocaleString('pt-BR')}
      </Text>
      <Text style={styles.pointsLabel}>{label}</Text>
    </View>
  );
}

function TransactionItem({ tx }: { tx: any }) {
  const isCredit = tx.points > 0;
  return (
    <View style={styles.txItem}>
      <View style={[styles.txIcon, { backgroundColor: isCredit ? COLORS.successLight : COLORS.dangerLight }]}>
        <Ionicons name={isCredit ? 'arrow-down' : 'arrow-up'} size={16} color={isCredit ? COLORS.success : COLORS.danger} />
      </View>
      <View style={styles.txInfo}>
        <Text style={styles.txDesc} numberOfLines={1}>{tx.description}</Text>
        <Text style={styles.txDate}>{new Date(tx.createdAt).toLocaleDateString('pt-BR')}</Text>
      </View>
      <Text style={[styles.txPoints, { color: isCredit ? COLORS.success : COLORS.danger }]}>
        {isCredit ? '+' : ''}{tx.points.toLocaleString('pt-BR')} pts
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [balances, setBalances] = useState<Record<string, Balance>>({});
  const [recentTx, setRecentTx] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await mobileApi.get<{ data: ProfileData }>('/clients/me/profile');
      setProfile(res.data);

      // Fetch balance for each pet
      const bals: Record<string, Balance> = {};
      for (const pet of res.data.pets) {
        try {
          const balRes = await mobileApi.get<{ data: Balance }>(`/points/balance/${pet.id}`);
          bals[pet.id] = balRes.data;
        } catch { bals[pet.id] = { available: 0, reserve: 0, total: 0 }; }
      }
      setBalances(bals);

      // Fetch recent transactions for first pet
      if (res.data.pets.length > 0) {
        const txRes = await mobileApi.get<{ data: any[] }>(`/points/history/${res.data.pets[0].id}?limit=5`);
        setRecentTx(txRes.data);
      }
    } catch { /* silently handle */ }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalAvailable = Object.values(balances).reduce((sum, b) => sum + b.available, 0);
  const totalReserve = Object.values(balances).reduce((sum, b) => sum + b.reserve, 0);

  const firstName = user?.name?.split(' ')[0] ?? 'Cliente';

  const nextExpiry = profile?.pets
    .flatMap((p) => p.contracts)
    .sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime())[0];

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <LinearGradient colors={['#1E3A8A', '#1E40AF']} style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Olá, {firstName} 👋</Text>
              <Text style={styles.greetingSubtitle}>Bem-vindo ao seu painel</Text>
            </View>
            <TouchableOpacity style={styles.bellBtn} onPress={() => router.push('/(tabs)/notifications')}>
              <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
              <View style={styles.bellDot} />
            </TouchableOpacity>
          </View>

          {/* Main Balance Card */}
          <View style={styles.mainBalance}>
            <Text style={styles.mainBalanceLabel}>Saldo Total Disponível</Text>
            <Text style={styles.mainBalanceValue}>{totalAvailable.toLocaleString('pt-BR')}</Text>
            <Text style={styles.mainBalanceUnit}>pontos</Text>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Balance Grid */}
          <View style={styles.balanceGrid}>
            <PointsCard label="Disponível" value={totalAvailable} color={COLORS.success} icon="checkmark-circle" />
            <PointsCard label="Fundo de Reserva" value={totalReserve} color={COLORS.gold} icon="shield-checkmark" />
          </View>

          {/* Next Renewal */}
          {nextExpiry && (
            <View style={styles.renewalCard}>
              <View style={styles.renewalLeft}>
                <Ionicons name="calendar-outline" size={20} color={COLORS.warning} />
                <View style={{ marginLeft: SPACING.sm }}>
                  <Text style={styles.renewalTitle}>Próxima Renovação</Text>
                  <Text style={styles.renewalDate}>
                    {new Date(nextExpiry.endDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </Text>
                </View>
              </View>
              <View style={styles.renewalBadge}>
                <Text style={styles.renewalBadgeText}>Ativo</Text>
              </View>
            </View>
          )}

          {/* CTA Button */}
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/services')}
            activeOpacity={0.85}
            style={styles.ctaWrapper}
          >
            <LinearGradient colors={['#D4AF37', '#F4D03F']} style={styles.ctaBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Ionicons name="gift-outline" size={20} color={COLORS.primary} />
              <Text style={styles.ctaText}>Solicitar Utilização de Pontos</Text>
              <Ionicons name="chevron-forward" size={18} color={COLORS.primary} />
            </LinearGradient>
          </TouchableOpacity>

          {/* Pets Quick View */}
          {profile && profile.pets.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Meus Pets</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/pets')}>
                  <Text style={styles.sectionLink}>Ver todos</Text>
                </TouchableOpacity>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.petScroll}>
                {profile.pets.map((pet) => {
                  const bal = balances[pet.id];
                  const emoji = { DOG: '🐕', CAT: '🐈', BIRD: '🦜', RABBIT: '🐇', RODENT: '🐹', REPTILE: '🦎', OTHER: '🐾' }[pet.species] ?? '🐾';
                  return (
                    <TouchableOpacity
                      key={pet.id}
                      style={styles.petCard}
                      onPress={() => router.push(`/pet/${pet.id}` as any)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.petEmoji}>{emoji}</Text>
                      <Text style={styles.petName}>{pet.name}</Text>
                      <Text style={styles.petBalance}>{(bal?.available ?? 0).toLocaleString('pt-BR')} pts</Text>
                      <Text style={styles.petBalanceLabel}>disponíveis</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Recent Transactions */}
          {recentTx.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Histórico Recente</Text>
              </View>
              <View style={styles.txCard}>
                {recentTx.map((tx) => <TransactionItem key={tx.id} tx={tx} />)}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.xl + SPACING.lg },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.xl },
  greeting: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5 },
  greetingSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  bellBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  bellDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: '#F4D03F', borderWidth: 1.5, borderColor: '#1E40AF' },
  mainBalance: { alignItems: 'center', paddingVertical: SPACING.lg },
  mainBalanceLabel: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginBottom: SPACING.xs },
  mainBalanceValue: { fontSize: 56, fontWeight: '800', color: '#FFFFFF', letterSpacing: -2, lineHeight: 60 },
  mainBalanceUnit: { fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  content: { flex: 1, marginTop: -SPACING.lg, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, backgroundColor: COLORS.background, padding: SPACING.lg, paddingTop: SPACING.xl },
  balanceGrid: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md },
  pointsCard: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderLeftWidth: 4, ...SHADOWS.card, alignItems: 'flex-start',
  },
  pointsCardSmall: { padding: SPACING.sm },
  pointsCardIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm },
  pointsValue: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },
  pointsValueSmall: { fontSize: 18 },
  pointsLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  renewalCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: COLORS.warningLight, borderRadius: RADIUS.lg, padding: SPACING.md,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: `${COLORS.warning}30`,
  },
  renewalLeft: { flexDirection: 'row', alignItems: 'center' },
  renewalTitle: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  renewalDate: { fontSize: 14, color: COLORS.textPrimary, fontWeight: '700', marginTop: 2 },
  renewalBadge: { backgroundColor: COLORS.success, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  renewalBadgeText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  ctaWrapper: { marginBottom: SPACING.lg, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOWS.button },
  ctaBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: 18 },
  ctaText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  section: { marginBottom: SPACING.lg },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  sectionLink: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  petScroll: { marginHorizontal: -SPACING.lg, paddingHorizontal: SPACING.lg },
  petCard: {
    width: 120, backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md,
    marginRight: SPACING.md, alignItems: 'center', ...SHADOWS.card,
  },
  petEmoji: { fontSize: 36, marginBottom: SPACING.sm },
  petName: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  petBalance: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  petBalanceLabel: { fontSize: 10, color: COLORS.textMuted, marginTop: 1 },
  txCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, ...SHADOWS.card, overflow: 'hidden' },
  txItem: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  txIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  txDate: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  txPoints: { fontSize: 14, fontWeight: '700' },
});
