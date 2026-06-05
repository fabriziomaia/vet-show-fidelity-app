import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { mobileApi } from '../../services/api';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

const NOTIF_ICONS: Record<string, { icon: string; color: string }> = {
  POINTS_ADDED: { icon: 'star', color: COLORS.gold },
  REDEMPTION_APPROVED: { icon: 'checkmark-circle', color: COLORS.success },
  REDEMPTION_REJECTED: { icon: 'close-circle', color: COLORS.danger },
  CONTRACT_EXPIRING: { icon: 'warning', color: COLORS.warning },
  CONTRACT_RENEWED: { icon: 'refresh-circle', color: COLORS.primary },
  WELCOME: { icon: 'paw', color: COLORS.primary },
  GENERAL: { icon: 'information-circle', color: COLORS.textSecondary },
};

export default function NotificationsScreen() {
  const [notifs, setNotifs] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = useCallback(async () => {
    const res = await mobileApi.get<{ data: any[] }>('/notifications');
    setNotifs(res.data);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const markRead = async (id: string) => {
    await mobileApi.patch(`/notifications/${id}/read`);
    setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, readAt: new Date() } : n));
  };

  const markAllRead = async () => {
    await mobileApi.patch('/notifications/read-all');
    setNotifs((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? new Date() })));
  };

  const unread = notifs.filter((n) => !n.readAt).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.title}>Notificações</Text>
          {unread > 0 && <Text style={styles.subtitle}>{unread} não lidas</Text>}
        </View>
        {unread > 0 && (
          <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
            <Text style={styles.markAllText}>Marcar todas</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetch(); }} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {notifs.length === 0 && (
          <View style={styles.empty}>
            <Text style={{ fontSize: 50 }}>🔔</Text>
            <Text style={styles.emptyTitle}>Sem notificações</Text>
          </View>
        )}
        {notifs.map((n) => {
          const { icon, color } = NOTIF_ICONS[n.type] ?? NOTIF_ICONS.GENERAL;
          const isUnread = !n.readAt;
          return (
            <TouchableOpacity key={n.id} onPress={() => markRead(n.id)} activeOpacity={0.8}>
              <View style={[styles.notifCard, isUnread && styles.notifCardUnread]}>
                <View style={[styles.notifIcon, { backgroundColor: `${color}15` }]}>
                  <Ionicons name={icon as any} size={22} color={color} />
                </View>
                <View style={styles.notifBody}>
                  <Text style={styles.notifTitle}>{n.title}</Text>
                  <Text style={styles.notifText}>{n.body}</Text>
                  <Text style={styles.notifDate}>{new Date(n.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
                {isUnread && <View style={styles.unreadDot} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.lg, backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  markAllBtn: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.md, backgroundColor: COLORS.primaryLight },
  markAllText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  content: { padding: SPACING.lg, gap: SPACING.sm },
  notifCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md, flexDirection: 'row', gap: SPACING.md, ...SHADOWS.card },
  notifCardUnread: { borderLeftWidth: 3, borderLeftColor: COLORS.primary, backgroundColor: `${COLORS.primaryLight}80` },
  notifIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  notifBody: { flex: 1 },
  notifTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  notifText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  notifDate: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, alignSelf: 'center' },
  empty: { alignItems: 'center', paddingVertical: 80, gap: SPACING.md },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textSecondary },
});
