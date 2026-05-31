import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReceiptStore } from '../../src/stores/receiptStore';
import { useAuthStore } from '../../src/stores/authStore';
import { ReceiptCard } from '../../src/components/receipt/ReceiptCard';
import { colors } from '../../src/theme/colors';
import { sp, radius } from '../../src/theme/spacing';
import { MOCK_WEEKLY } from '../../src/lib/mockData';

const QUICK_ACTIONS = [
  { key: 'nfc',       label: 'NFC Tap',   iconDesc: 'nfc phone waves' },
  { key: 'scan',      label: 'Scan',      iconDesc: 'camera scan' },
  { key: 'split',     label: 'Split',     iconDesc: 'scissors' },
  { key: 'export',    label: 'Export',    iconDesc: 'export box' },
  { key: 'analytics', label: 'Analytics', iconDesc: 'bar chart' },
];

function SparkBar({ index, percent, isActive }: { index: number; percent: number; isActive: boolean }) {
  const h = useSharedValue(0);
  useEffect(() => {
    h.value = withDelay(index * 80, withTiming(percent, { duration: 500 }));
  }, []);
  const style = useAnimatedStyle(() => ({ height: `${h.value}%` }));
  return (
    <View style={sparkStyles.track}>
      <Animated.View
        style={[sparkStyles.bar, { backgroundColor: isActive ? colors.blue : 'rgba(0,117,235,0.3)' }, style]}
      />
    </View>
  );
}

const sparkStyles = StyleSheet.create({
  track: { flex: 1, height: 40, justifyContent: 'flex-end' },
  bar: { borderRadius: 3, width: '100%', minHeight: 3 },
});

export default function HomeScreen() {
  const router = useRouter();
  const { receipts } = useReceiptStore();
  const { user } = useAuthStore();
  const recent = receipts.slice(0, 4);

  const now = new Date();
  const monthTotal = receipts.reduce((s, r) => {
    const d = new Date(r.purchased_at);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      ? s + r.total : s;
  }, 0);

  const maxAmt = Math.max(...MOCK_WEEKLY.map((d) => d.amt), 1);
  const displayName = user?.email?.split('@')[0] ?? 'there';
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(300)} style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.name}>{displayName}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{displayName[0]?.toUpperCase() ?? 'T'}</Text>
          </View>
        </Animated.View>

        {/* Balance card */}
        <Animated.View entering={FadeInDown.duration(300).delay(60)} style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total spent this month</Text>
          <Text style={styles.balanceAmount}>AED {monthTotal.toFixed(2)}</Text>
          <View style={styles.trendRow}>
            <Text style={styles.trendOrange}>vs last month</Text>
          </View>
          <View style={styles.sparkRow}>
            {MOCK_WEEKLY.map((d, i) => (
              <SparkBar key={i} index={i} percent={(d.amt / maxAmt) * 100} isActive={i === 5} />
            ))}
          </View>
        </Animated.View>

        {/* Quick actions */}
        <Animated.View entering={FadeInDown.duration(300).delay(120)} style={styles.quickActions}>
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.key}
              style={styles.quickAction}
              onPress={() => {
                if (action.key === 'nfc' || action.key === 'scan') router.push('/(tabs)/add');
                else if (action.key === 'analytics') router.push('/(tabs)/analytics');
              }}
            >
              <View style={styles.quickActionCircle}>
                <View style={styles.quickActionIcon} accessibilityLabel={action.iconDesc} />
              </View>
              <Text style={styles.quickActionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* NFC banner */}
        <Animated.View entering={FadeInDown.duration(300).delay(180)}>
          <TouchableOpacity style={styles.nfcBanner} onPress={() => router.push('/(tabs)/add')}>
            <View style={styles.nfcIconBlock}>
              <View style={styles.nfcIconPlaceholder} accessibilityLabel="nfc" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.nfcTitle}>Tap to get receipt</Text>
              <Text style={styles.nfcSub}>Hold near any tapli-enabled reader</Text>
            </View>
            <View style={styles.chevron} accessibilityLabel="chevron-right" />
          </TouchableOpacity>
        </Animated.View>

        {/* Recent receipts */}
        <Animated.View entering={FadeInDown.duration(300).delay(240)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent receipts</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/receipts')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.receiptList}>
            {recent.map((r, i) => (
              <ReceiptCard
                key={r.id}
                receipt={r}
                isLast={i === recent.length - 1}
                onPress={() => router.push(`/receipt/${r.id}` as any)}
              />
            ))}
          </View>
        </Animated.View>

        {/* Eco counter */}
        <Animated.View entering={FadeInDown.duration(300).delay(300)} style={styles.ecoCard}>
          <View accessibilityLabel="leaf" style={styles.ecoIcon} />
          <View>
            <Text style={styles.ecoTitle}>{receipts.length} paper receipts avoided</Text>
            <Text style={styles.ecoSub}>
              Estimated {(receipts.length * 1.8).toFixed(1)}g BPA-free chemicals saved
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: sp.lg, paddingBottom: 100, gap: sp.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: sp.sm },
  greeting: { fontSize: 13, color: colors.textMuted },
  name: { fontSize: 22, fontWeight: '700', color: colors.text, letterSpacing: -0.44 },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  balanceCard: {
    backgroundColor: '#0D1B2E', borderRadius: radius.xl, padding: sp.xxl,
    borderWidth: 1, borderColor: 'rgba(0,117,235,0.2)', overflow: 'hidden',
  },
  balanceLabel: { fontSize: 13, color: colors.textSub, marginBottom: sp.xs },
  balanceAmount: { fontSize: 38, fontWeight: '800', color: colors.text, letterSpacing: -1.14 },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: sp.xs },
  trendOrange: { fontSize: 12, color: colors.textMuted },
  sparkRow: { flexDirection: 'row', height: 40, marginTop: sp.md, gap: 3 },
  quickActions: {
    flexDirection: 'row', backgroundColor: colors.card,
    borderRadius: radius.lg, padding: sp.lg, justifyContent: 'space-around',
  },
  quickAction: { alignItems: 'center', gap: 6 },
  quickActionCircle: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  quickActionIcon: { width: 24, height: 24, borderRadius: 4, backgroundColor: colors.text, opacity: 0.7 },
  quickActionLabel: { fontSize: 11, fontWeight: '500', color: colors.textSub },
  nfcBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,117,235,0.06)',
    borderWidth: 1, borderColor: 'rgba(0,117,235,0.25)',
    borderRadius: radius.lg, padding: sp.lg, gap: sp.md,
  },
  nfcIconBlock: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: colors.blueDim, alignItems: 'center', justifyContent: 'center',
  },
  nfcIconPlaceholder: { width: 20, height: 20, borderRadius: 4, backgroundColor: colors.blue },
  nfcTitle: { fontSize: 14, fontWeight: '600', color: colors.text },
  nfcSub: { fontSize: 12, color: colors.textSub },
  chevron: { width: 16, height: 16, borderRadius: 3, backgroundColor: colors.textMuted },
  section: { gap: sp.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  seeAll: { fontSize: 13, color: colors.blue },
  receiptList: { backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden' },
  ecoCard: {
    flexDirection: 'row', alignItems: 'center', gap: sp.md,
    backgroundColor: colors.greenDim,
    borderWidth: 1, borderColor: 'rgba(0,210,106,0.2)',
    borderRadius: radius.lg, padding: sp.lg,
  },
  ecoIcon: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.green },
  ecoTitle: { fontSize: 13, fontWeight: '600', color: colors.green },
  ecoSub: { fontSize: 11, color: colors.textSub, marginTop: 2 },
});
