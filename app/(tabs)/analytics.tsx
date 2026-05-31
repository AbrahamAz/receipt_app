import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useReceiptStore } from '../../src/stores/receiptStore';
import { ReceiptCard } from '../../src/components/receipt/ReceiptCard';
import { BarChart } from '../../src/components/dashboard/BarChart';
import { CategoryList } from '../../src/components/dashboard/CategoryList';
import { colors } from '../../src/theme/colors';
import { sp, radius } from '../../src/theme/spacing';
import { MOCK_WEEKLY } from '../../src/lib/mockData';

export default function AnalyticsScreen() {
  const router = useRouter();
  const { receipts } = useReceiptStore();

  const now = new Date();
  const monthLabel = now.toLocaleDateString('en-AE', { month: 'long', year: 'numeric' });

  const monthReceipts = receipts.filter((r) => {
    const d = new Date(r.purchased_at);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const total = monthReceipts.reduce((s, r) => s + r.total, 0);
  const avg = monthReceipts.length > 0 ? total / monthReceipts.length : 0;
  const topMerchants = [...receipts].sort((a, b) => b.total - a.total).slice(0, 4);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(300)} style={styles.header}>
          <Text style={styles.title}>Analytics</Text>
          <View style={styles.periodPill}>
            <Text style={styles.periodText}>{monthLabel}</Text>
            <View style={styles.periodChevron} accessibilityLabel="chevron" />
          </View>
        </Animated.View>

        {/* Total spend card */}
        <Animated.View entering={FadeInDown.duration(300).delay(60)} style={styles.card}>
          <Text style={styles.cardLabel}>TOTAL SPENT</Text>
          <Text style={styles.cardAmount}>AED {total.toFixed(2)}</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{monthReceipts.length}</Text>
              <Text style={styles.statLabel}>Receipts</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>AED {avg.toFixed(0)}</Text>
              <Text style={styles.statLabel}>Avg transaction</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.orange }]}>--</Text>
              <Text style={styles.statLabel}>vs last month</Text>
            </View>
          </View>
        </Animated.View>

        {/* Weekly bar chart */}
        <Animated.View entering={FadeInDown.duration(300).delay(120)} style={styles.card}>
          <Text style={styles.sectionTitle}>Daily spending</Text>
          <BarChart data={MOCK_WEEKLY} />
        </Animated.View>

        {/* Category breakdown */}
        <Animated.View entering={FadeInDown.duration(300).delay(180)} style={styles.card}>
          <Text style={styles.sectionTitle}>By category</Text>
          {receipts.length > 0 ? (
            <CategoryList receipts={receipts} />
          ) : (
            <Text style={styles.emptyText}>No data yet</Text>
          )}
        </Animated.View>

        {/* Top merchants */}
        <Animated.View entering={FadeInDown.duration(300).delay(240)} style={styles.merchantCard}>
          <Text style={[styles.sectionTitle, { padding: sp.lg, paddingBottom: sp.sm }]}>Top merchants</Text>
          {topMerchants.map((r, i) => (
            <ReceiptCard
              key={r.id}
              receipt={r}
              isLast={i === topMerchants.length - 1}
              onPress={() => router.push(`/receipt/${r.id}` as any)}
            />
          ))}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: sp.lg, paddingBottom: 100, gap: sp.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: sp.sm },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  periodPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.card, borderRadius: radius.pill,
    paddingHorizontal: sp.md, paddingVertical: sp.xs,
    borderWidth: 1, borderColor: colors.border,
  },
  periodText: { fontSize: 13, color: colors.text, fontWeight: '500' },
  periodChevron: { width: 10, height: 10, borderRadius: 2, backgroundColor: colors.textMuted },
  card: { backgroundColor: colors.card, borderRadius: radius.xl, padding: sp.lg },
  cardLabel: { fontSize: 12, fontWeight: '600', color: colors.textMuted, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: sp.xs },
  cardAmount: { fontSize: 38, fontWeight: '800', color: colors.text, letterSpacing: -1, marginBottom: sp.md },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 14, fontWeight: '700', color: colors.text },
  statLabel: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  statDivider: { width: 1, height: 28, backgroundColor: colors.border },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: sp.md },
  emptyText: { fontSize: 13, color: colors.textMuted, textAlign: 'center', paddingVertical: sp.xxl },
  merchantCard: { backgroundColor: colors.card, borderRadius: radius.xl, overflow: 'hidden' },
});
