import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Modal,
  Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { mobileApi } from '../../services/api';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

interface Service {
  id: string;
  name: string;
  description?: string;
  basePrice?: number;
  loyaltyEligible: boolean;
  pointRedemptionOk: boolean;
  category: { name: string };
}

interface ServiceCategory {
  id: string;
  name: string;
  services: Service[];
}

const CATEGORY_ICONS: Record<string, string> = {
  'Consultas': 'stethoscope-outline',
  'Exames': 'flask-outline',
  'Vacinas': 'medkit-outline',
  'Cirurgias e Procedimentos': 'cut-outline',
  'Internação': 'bed-outline',
};

export default function ServicesScreen() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Service | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [petId, setPetId] = useState('');
  const [points, setPoints] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    mobileApi.get<{ data: ServiceCategory[] }>('/services/categories')
      .then((res) => setCategories(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleRedeem = async () => {
    if (!petId || !points) { Alert.alert('Atenção', 'Preencha todos os campos.'); return; }
    setSubmitting(true);
    try {
      await mobileApi.post('/redemptions', {
        petId, serviceId: selected!.id, pointsUsed: Number(points),
      });
      setModalVisible(false);
      setPetId(''); setPoints('');
      Alert.alert('Solicitação enviada!', 'Sua solicitação foi enviada e será analisada pela equipe.');
    } catch (err: any) {
      Alert.alert('Erro', err.message ?? 'Falha ao enviar solicitação');
    } finally { setSubmitting(false); }
  };

  if (loading) {
    return <View style={styles.loader}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Text style={styles.title}>Serviços Elegíveis</Text>
        <Text style={styles.subtitle}>Utilize seus pontos nestes serviços</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {categories.map((cat) => (
          <View key={cat.id} style={styles.categorySection}>
            <View style={styles.categoryHeader}>
              <View style={styles.categoryIcon}>
                <Ionicons name={(CATEGORY_ICONS[cat.name] ?? 'medical-outline') as any} size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.categoryName}>{cat.name}</Text>
            </View>

            {cat.services.filter((s) => s.pointRedemptionOk).map((svc) => (
              <View key={svc.id} style={styles.serviceCard}>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>{svc.name}</Text>
                  {svc.description && <Text style={styles.serviceDesc}>{svc.description}</Text>}
                  {svc.loyaltyEligible && (
                    <View style={styles.discountBadge}>
                      <Ionicons name="pricetag" size={11} color={COLORS.gold} />
                      <Text style={styles.discountText}>20% de desconto fidelidade</Text>
                    </View>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.redeemBtn}
                  onPress={() => { setSelected(svc); setModalVisible(true); }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.redeemBtnText}>Resgatar</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>

      {/* Redemption Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Solicitar Resgate</Text>
            <Text style={styles.modalService}>{selected?.name}</Text>

            <Text style={styles.fieldLabel}>ID do Pet</Text>
            <View style={styles.textInput}>
              <Ionicons name="paw-outline" size={16} color={COLORS.textMuted} />
              <Text
                style={[styles.textInputText, !petId && { color: COLORS.textMuted }]}
                onPress={() => Alert.alert('Dica', 'Seu Pet ID está disponível na tela de Meus Pets.')}
              >
                {petId || 'UUID do seu pet'}
              </Text>
            </View>

            <Text style={styles.fieldLabel}>Pontos a utilizar</Text>
            <View style={styles.textInput}>
              <Ionicons name="star-outline" size={16} color={COLORS.textMuted} />
              <Text style={[styles.textInputText, !points && { color: COLORS.textMuted }]}>
                {points || 'Ex: 150'}
              </Text>
            </View>

            <View style={styles.modalInfo}>
              <Ionicons name="information-circle-outline" size={16} color={COLORS.primary} />
              <Text style={styles.modalInfoText}>
                A solicitação será analisada pela equipe da Vet Show. Você receberá uma notificação com o resultado.
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => { setModalVisible(false); setPetId(''); setPoints(''); }}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, submitting && { opacity: 0.7 }]}
                onPress={handleRedeem}
                disabled={submitting}
              >
                {submitting
                  ? <ActivityIndicator size="small" color="#FFFFFF" />
                  : <Text style={styles.confirmBtnText}>Confirmar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.lg, backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  content: { padding: SPACING.lg, gap: SPACING.xl },
  categorySection: {},
  categoryHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  categoryIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  categoryName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  serviceCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm, flexDirection: 'row', alignItems: 'center', ...SHADOWS.card },
  serviceInfo: { flex: 1 },
  serviceName: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  serviceDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  discountBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  discountText: { fontSize: 11, color: COLORS.gold, fontWeight: '600' },
  redeemBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 8, marginLeft: SPACING.md },
  redeemBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.card, borderTopLeftRadius: RADIUS.xl + 4, borderTopRightRadius: RADIUS.xl + 4, padding: SPACING.xl, paddingBottom: SPACING.xxl },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, alignSelf: 'center', marginBottom: SPACING.lg },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  modalService: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.lg },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginBottom: SPACING.xs, marginTop: SPACING.sm },
  textInput: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 14, backgroundColor: COLORS.muted },
  textInputText: { fontSize: 14, color: COLORS.textPrimary, flex: 1 },
  modalInfo: { flexDirection: 'row', gap: SPACING.sm, backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, padding: SPACING.md, marginTop: SPACING.lg },
  modalInfoText: { fontSize: 12, color: COLORS.primary, flex: 1, lineHeight: 18 },
  modalActions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.xl },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  cancelBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
  confirmBtn: { flex: 1, paddingVertical: 14, borderRadius: RADIUS.lg, backgroundColor: COLORS.primary, alignItems: 'center' },
  confirmBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
