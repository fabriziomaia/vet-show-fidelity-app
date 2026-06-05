import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../stores/auth.store';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

interface MenuItemProps {
  icon: string; label: string; onPress: () => void; destructive?: boolean;
}

function MenuItem({ icon, label, onPress, destructive }: MenuItemProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.menuItem} activeOpacity={0.7}>
      <View style={[styles.menuIcon, { backgroundColor: destructive ? COLORS.dangerLight : COLORS.muted }]}>
        <Ionicons name={icon as any} size={20} color={destructive ? COLORS.danger : COLORS.primary} />
      </View>
      <Text style={[styles.menuLabel, destructive && { color: COLORS.danger }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={destructive ? COLORS.danger : COLORS.textMuted} />
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Sair', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => { logout(); router.replace('/(auth)/login'); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Profile Header */}
        <LinearGradient colors={['#1E3A8A', '#1E40AF']} style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() ?? 'C'}</Text>
          </View>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={styles.memberBadge}>
            <Ionicons name="paw" size={12} color={COLORS.gold} />
            <Text style={styles.memberText}>Membro Fidelidade</Text>
          </View>
        </LinearGradient>

        {/* Menu Sections */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>CONTA</Text>
          <View style={styles.menuCard}>
            <MenuItem icon="person-outline" label="Editar Perfil" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem icon="lock-closed-outline" label="Alterar Senha" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem icon="notifications-outline" label="Preferências de Notificação" onPress={() => {}} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>PROGRAMA DE FIDELIDADE</Text>
          <View style={styles.menuCard}>
            <MenuItem icon="document-text-outline" label="Meus Contratos" onPress={() => router.push('/(tabs)/pets')} />
            <View style={styles.divider} />
            <MenuItem icon="time-outline" label="Histórico de Pontos" onPress={() => router.push('/(tabs)/pets')} />
            <View style={styles.divider} />
            <MenuItem icon="information-circle-outline" label="Regulamento do Programa" onPress={() => {}} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>SUPORTE</Text>
          <View style={styles.menuCard}>
            <MenuItem icon="help-circle-outline" label="Central de Ajuda" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem icon="call-outline" label="Falar com a Clínica" onPress={() => {}} />
          </View>
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <View style={styles.menuCard}>
            <MenuItem icon="log-out-outline" label="Sair da conta" onPress={handleLogout} destructive />
          </View>
        </View>

        <Text style={styles.version}>Vet Show Fidelidade v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: SPACING.xxl },
  header: { padding: SPACING.xl, alignItems: 'center', paddingVertical: SPACING.xxl },
  avatar: { width: 80, height: 80, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)', marginBottom: SPACING.md },
  avatarText: { fontSize: 36, fontWeight: '800', color: '#FFFFFF' },
  userName: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  userEmail: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: SPACING.md },
  memberBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 6 },
  memberText: { fontSize: 12, fontWeight: '700', color: COLORS.goldLight },
  section: { paddingHorizontal: SPACING.lg, marginTop: SPACING.lg },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 1, marginBottom: SPACING.sm },
  menuCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.xl, ...SHADOWS.card, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md },
  menuIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  divider: { height: 1, backgroundColor: COLORS.border, marginLeft: 72 },
  version: { textAlign: 'center', fontSize: 12, color: COLORS.textMuted, marginTop: SPACING.xl },
});
