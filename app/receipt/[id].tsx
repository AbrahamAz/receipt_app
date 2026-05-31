import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReceiptStore } from '../../src/stores/receiptStore';
import { PaperReceipt } from '../../src/components/receipt/PaperReceipt';
import { Badge } from '../../src/components/ui/Badge';
import { Toggle } from '../../src/components/ui/Toggle';
import { Button } from '../../src/components/ui/Button';
import { SplitSheet } from '../../src/components/split/SplitSheet';
import { colors } from '../../src/theme/colors';
import { sp, radius } from '../../src/theme/spacing';
import { CATEGORIES } from '../../src/theme/categories';

const ACTIONS = [
  { key: 'split',    label: 'Split',    iconDesc: 'scissors' },
  { key: 'share',    label: 'Share',    iconDesc: 'share arrow' },
  { key: 'warranty', label: 'Warranty', iconDesc: 'shield check' },
  { key: 'label',    label: 'Label',    iconDesc: 'tag outline' },
  { key: 'expense',  label: 'Expense',  iconDesc: 'briefcase' },
];

function formatDate(iso: string) {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString('en-AE', { day: 'numeric', month: 'long', year: 'numeric' }),
    time: d.toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit', hour12: false }),
  };
}

export default function ReceiptDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { receipts, remove, update } = useReceiptStore();
  const [splitOpen, setSplitOpen] = useState(false);

  const receipt = receipts.find((r) => r.id === id);

  if (!receipt) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Receipt not found</Text>
          <Button label="Go back" onPress={() => router.back()} style={{ marginTop: sp.md }} />
        </View>
      </SafeAreaView>
    );
  }

  const { date, time } = formatDate(receipt.purchased_at);
  const cat = CATEGORIES[receipt.category] ?? CATEGORIES.other;

  const handleDelete = () => {
    Alert.alert('Delete receipt', 'This receipt will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          remove(id);
          router.back();
        },
      },
    ]);
  };

  const handleAction = (key: string) => {
    if (key === 'split') setSplitOpen(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <View style={styles.backIcon} accessibilityLabel="back" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {receipt.merchant_short ?? receipt.merchant_name}
          </Text>
          <Badge type="category" category={receipt.category} />
        </View>

        {/* Amount hero */}
        <Animated.View entering={FadeInDown.duration(300)} style={styles.amountCard}>
          <Text style={styles.amountLabel}>TOTAL PAID</Text>
          <Text style={styles.amount}>
            {receipt.currency} {receipt.total.toFixed(2)}
          </Text>
          <View style={styles.dateRow}>
            <View style={styles.miniIcon} accessibilityLabel="calendar" />
            <Text style={styles.dateText}>{date}</Text>
            <View style={[styles.miniIcon, { marginLeft: sp.sm }]} accessibilityLabel="clock" />
            <Text style={styles.dateText}>{time}</Text>
          </View>
        </Animated.View>

        {/* Action row */}
        <Animated.View entering={FadeInDown.duration(300).delay(60)}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.actionsRow}
          >
            {ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.key}
                style={styles.actionPill}
                onPress={() => handleAction(action.key)}
              >
                <View style={styles.actionIcon} accessibilityLabel={action.iconDesc} />
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Paper receipt */}
        <Animated.View entering={FadeInDown.duration(300).delay(120)} style={styles.receiptSection}>
          <Text style={styles.receiptSectionLabel}>DIGITAL RECEIPT</Text>
          <PaperReceipt receipt={receipt} />
        </Animated.View>

        {/* Business expense card */}
        <Animated.View entering={FadeInDown.duration(300).delay(180)} style={styles.businessCard}>
          <View style={styles.expenseRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.expenseTitle}>Business expense</Text>
              <Text style={styles.expenseSub}>Include in expense report</Text>
            </View>
            <Toggle
              value={receipt.is_business ?? false}
              onChange={(v) => update(id, { is_business: v })}
            />
          </View>
          <View style={styles.rowDivider} />
          <View style={styles.methodRow}>
            <Text style={styles.methodLabel}>Delivery method</Text>
            <Text style={styles.methodValue}>
              {(receipt.delivery_method ?? 'manual').toUpperCase()}
            </Text>
          </View>
        </Animated.View>

        {/* Delete */}
        <Animated.View entering={FadeInDown.duration(300).delay(240)} style={styles.deleteWrapper}>
          <Button
            label="Delete receipt"
            variant="destructive"
            fullWidth
            onPress={handleDelete}
          />
        </Animated.View>
      </ScrollView>

      <SplitSheet
        visible={splitOpen}
        onClose={() => setSplitOpen(false)}
        merchantName={receipt.merchant_short ?? receipt.merchant_name}
        total={receipt.total}
        currency={receipt.currency}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundText: { fontSize: 16, color: colors.textSub },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: sp.sm,
    padding: sp.lg, paddingBottom: sp.sm,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center',
  },
  backIcon: { width: 16, height: 16, borderRadius: 3, backgroundColor: colors.textSub },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '600', color: colors.text },
  amountCard: {
    backgroundColor: colors.card, borderRadius: radius.xl,
    padding: sp.xl, margin: sp.lg, marginTop: sp.sm,
  },
  amountLabel: {
    fontSize: 11, fontWeight: '600', color: colors.textMuted,
    letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: sp.xs,
  },
  amount: { fontSize: 46, fontWeight: '800', color: colors.text, letterSpacing: -1.38 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: sp.sm },
  miniIcon: { width: 12, height: 12, borderRadius: 2, backgroundColor: colors.textMuted },
  dateText: { fontSize: 12, color: colors.textSub },
  actionsRow: { paddingHorizontal: sp.lg, gap: sp.sm, paddingBottom: sp.sm },
  actionPill: {
    alignItems: 'center', gap: 6,
    backgroundColor: colors.card, borderRadius: 14,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: sp.lg, paddingVertical: 10,
  },
  actionIcon: { width: 18, height: 18, borderRadius: 3, backgroundColor: colors.textSub },
  actionLabel: { fontSize: 11, color: colors.textSub },
  receiptSection: { marginHorizontal: sp.lg, marginBottom: sp.sm },
  receiptSectionLabel: {
    fontSize: 12, fontWeight: '600', color: colors.textMuted,
    letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: sp.sm,
  },
  businessCard: {
    backgroundColor: colors.card, borderRadius: radius.lg,
    margin: sp.lg, marginTop: 0, overflow: 'hidden',
  },
  expenseRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: sp.lg,
  },
  expenseTitle: { fontSize: 14, fontWeight: '500', color: colors.text },
  expenseSub: { fontSize: 12, color: colors.textSub, marginTop: 2 },
  rowDivider: { height: 1, backgroundColor: colors.border, marginHorizontal: sp.lg },
  methodRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: sp.lg,
  },
  methodLabel: { fontSize: 14, color: colors.text },
  methodValue: { fontSize: 13, color: colors.textSub, fontWeight: '500' },
  deleteWrapper: { padding: sp.lg, paddingTop: 0, paddingBottom: 100 },
});
