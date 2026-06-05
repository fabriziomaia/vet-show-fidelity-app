import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { mobileApi } from '../../services/api';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

const SPECIES_EMOJI: Record<string, string> = {
  DOG: '🐕', CAT: '🐈', BIRD: '🦜', RABBIT: '🐇', RODENT: '🐹', REPTILE: '🦎', OTHER: '🐾',
};

const TX_COLORS: Record<string, string> = {
  CREDIT_PAYMENT: COLORS.success, CREDIT_CONTRIBUTION: COLORS.success,
  CREDIT_RENEWAL_BONUS: COLORS.gold, CREDIT_ADMIN_ADJUSTMENT: COLORS.success,
  DEBIT_REDEMPTION: COLORS.danger, DEBIT_ADMIN_ADJUSTMENT: COLORS.danger,
};

export default function PetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [pet, setPet] = useState<any>(null);
  const [balance, setBalance] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      mobileApi.get<{ data: any }>(`/pets/${id}`),
      mobileApi.get<{ data: any }>(`/points/balance/${id}`),
      mobileApi.get<{ data: any[] }>(`/points/history/${id}?limit=10`),
    ]).then(([petRes, balRes, histRes]) => {
      setPet(petRes.data);
      setBalance(balRes.data);
      setHistory(histRes.data);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <View style={styles.loader}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  if (!pet) return null;

  const activeContract = pet.contracts?.[0];
  const emoji = SPECIES_EMOJI[pet.species] ?? '🐾';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={['#1E3A8A', '#1E40AF']} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.petAvatar}>
            <Text style={styles.petEmoji}>{emoji}</Text>
          </View>
          <Text style={styles.petName}>{pet.name}</Text>
          <Text style={styles.petBreed}>{pet.breed ?? 'Sem raça definida'}</Text>
        </LinearGradient>

        <View style={styles.content}>
          {/* Balance Cards */}
          <View style={styles.balanceRow}>
            <View style={[styles.balanceCard, { borderTopColor: COLORS.success }]}>
              <Text style={[styles.balanceValue, { color: COLORS.success }]}>
                {(balance?.available ?? 0).toLocaleString('pt-BR')}
              </Text>
              <Text style={styles.balanceLabel}>Disponível</Text>
            </View>
            <View style={[styles.balanceCard, { borderTopColor: COLORS.gold }]}>
              <Text style={[styles.balanceValue, { color: COLORS.gold }]}>
                {(balance?.reserve ?? 0).toLocaleString('pt-BR')}
              </Text>
              <Text style={styles.balanceLabel}>Fundo de Reserva</Text>
            </View>
            <View style={[styles.balanceCard, { borderTopColor: COLORS.primary }]}>
              <Text style={[styles.balanceValue, { color: COLORS.primary }]}>
                {(balance?.total ?? 0).toLocaleString('pt-BR')}
              </Text>
              <Text style={styles.balanceLabel}>Total Acumulado</Text>
            </View>
          </View>

          {/* Contract Info */}
          {activeContract && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Contrato Ativo</Text>
              <View style={styles.contractCard}>
                <View style={styles.contractRow}>
                  <Text style={styles.contractLabel}>Nº do Contrato</Text>
                  <Text style={styles.contractValue}>{activeContract.contractNumber}</Text>
                </View>
                <View style={styles.contractRow}>
                  <Text style={styles.contractLabel}>Plano</Text>
                  <Text style={styles.contractValue}>{activeContract.plan?.name}</Text>
                </View>
                <View style={styles.contractRow}>
                  <Text style={styles.contractLabel}>Válido até</Text>
                  <Text style={[styles.contractValue, { color: COLORS.primary }]}>
                    {new Date(activeContract.endDate).toLocaleDateString('pt-BR')}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Transaction History */}
          {history.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Histórico de Pontos</Text>
              <View style={styles.txList}>
                {history.map((tx) => {
                  const isCredit = tx.points > 0;
                  return (
                    <View key={tx.id} style={styles.txItem}>
                      <View style={[styles.txIcon, { backgroundColor: `${TX_COLORS[tx.type] ?? COLORS.textMuted}15` }]}>
                        <Ionicons
                          name={isCredit ? 'arrow-down' : 'arrow-up'}
                          size={16}
                          color={TX_COLORS[tx.type] ?? COLORS.textMuted}
                        />
                      </View>
                      <View style={styles.txBody}>
                        <Text style={styles.txDesc} numberOfLines={1}>{tx.description}</Text>
                        <Text style={styles.txDate}>{new Date(tx.createdAt).toLocaleDateString('pt-BR')}</Text>
                      </View>
                      <View style={styles.txRight}>
                        <Text style={[styles.txPoints, { color: TX_COLORS[tx.type] ?? COLORS.textMuted }]}>
                          {isCredit ? '+' : ''}{tx.points.toLocaleString('pt-BR')} pts
                        </Text>
                        <Text style={styles.txBalance}>Saldo: {tx.balanceAfter.toLocaleString('pt-BR')}</Text>
                      </View>
                    </View>
                  );
                })}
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
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { padding: SPACING.lg, paddingBottom: SPACING.xl + SPACING.lg, alignItems: 'center' },
  backBtn: { alignSelf: 'flex-start', width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
  petAvatar: { width: 80, height: 80, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)', marginBottom: SPACING.md },
  petEmoji: { fontSize: 44 },
  petName: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5 },
  petBreed: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  content: { flex: 1, marginTop: -SPACING.lg, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, backgroundColor: COLORS.background, padding: SPACING.lg, paddingTop: SPACING.xl },
  balanceRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.xl },
  balanceCard: { flex: 1, backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md, borderTopWidth: 3, ...SHADOWS.card, alignItems: 'center' },
  balanceValue: { fontSize: 18, fontWeight: '800', letterSpacing: -0.5 },
  balanceLabel: { fontSize: 10, color: COLORS.textMuted, marginTop: 2, textAlign: 'center' },
  section: { marginBottom: SPACING.xl },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  contractCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOWS.card },
  contractRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  contractLabel: { fontSize: 13, color: COLORS.textSecondary },
  contractValue: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  txList: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOWS.card },
  txItem: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  txIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  txBody: { flex: 1 },
  txDesc: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  txDate: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  txRight: { alignItems: 'flex-end' },
  txPoints: { fontSize: 13, fontWeight: '800' },
  txBalance: { fontSize: 10, color: COLORS.textMuted, marginTop: 1 },
});
