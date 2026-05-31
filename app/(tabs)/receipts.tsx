import { useState, useMemo } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet,
  RefreshControl, TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReceiptStore } from '../../src/stores/receiptStore';
import { ReceiptCard } from '../../src/components/receipt/ReceiptCard';
import { Chip } from '../../src/components/ui/Chip';
import { colors } from '../../src/theme/colors';
import { sp, radius } from '../../src/theme/spacing';
import { CATEGORIES, CategoryKey } from '../../src/theme/categories';
import { CategoryKey as RcptCategoryKey } from '../../src/types/receipt';

const FILTER_CHIPS = [
  { key: 'all', label: 'All' },
  ...Object.entries(CATEGORIES).map(([k, v]) => ({ key: k, label: v.label })),
];

export default function ReceiptsScreen() {
  const router = useRouter();
  const { receipts, fetchReceipts, isLoading } = useReceiptStore();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = useMemo(() => {
    let result = receipts;
    if (activeFilter !== 'all') {
      result = result.filter((r) => r.category === activeFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.merchant_name.toLowerCase().includes(q) ||
          (r.merchant_short ?? '').toLowerCase().includes(q) ||
          (r.category ?? '').toLowerCase().includes(q),
      );
    }
    return result;
  }, [receipts, activeFilter, search]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={fetchReceipts}
            tintColor={colors.blue}
          />
        }
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(300)}>
          <Text style={styles.title}>Receipts</Text>
        </Animated.View>

        {/* Search bar */}
        <Animated.View entering={FadeInDown.duration(300).delay(60)} style={styles.searchBar}>
          <View style={styles.searchIcon} accessibilityLabel="filter" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search receipts..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </Animated.View>

        {/* Filter chips */}
        <Animated.View entering={FadeInDown.duration(300).delay(120)}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {FILTER_CHIPS.map((chip) => (
              <Chip
                key={chip.key}
                label={chip.label}
                active={activeFilter === chip.key}
                onPress={() => setActiveFilter(chip.key)}
              />
            ))}
          </ScrollView>
        </Animated.View>

        {/* Receipt list */}
        <Animated.View entering={FadeInDown.duration(300).delay(180)}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon} accessibilityLabel="receipts empty" />
              <Text style={styles.emptyTitle}>No receipts yet</Text>
              <Text style={styles.emptySub}>Add your first receipt to get started</Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => router.push('/(tabs)/add')}
              >
                <Text style={styles.emptyBtnText}>Add receipt</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.list}>
              {filtered.map((r, i) => (
                <ReceiptCard
                  key={r.id}
                  receipt={r}
                  isLast={i === filtered.length - 1}
                  onPress={() => router.push(`/receipt/${r.id}` as any)}
                />
              ))}
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: sp.lg, paddingBottom: 100, gap: sp.md },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, letterSpacing: -0.5, marginBottom: sp.xs },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.card, borderRadius: radius.md,
    paddingHorizontal: sp.lg, paddingVertical: 13, gap: sp.sm,
  },
  searchIcon: { width: 16, height: 16, borderRadius: 3, backgroundColor: colors.textMuted },
  searchInput: { flex: 1, fontSize: 15, color: colors.text },
  chipsRow: { gap: sp.sm, paddingBottom: sp.xs },
  list: { backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden' },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: sp.sm },
  emptyIcon: {
    width: 64, height: 64, borderRadius: radius.lg,
    backgroundColor: colors.card, marginBottom: sp.sm,
  },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  emptySub: { fontSize: 13, color: colors.textSub },
  emptyBtn: {
    backgroundColor: colors.blue, borderRadius: radius.md,
    paddingHorizontal: sp.xxl, paddingVertical: 13, marginTop: sp.sm,
  },
  emptyBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
