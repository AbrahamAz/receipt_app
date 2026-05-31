import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/stores/authStore';
import { Toggle } from '../../src/components/ui/Toggle';
import { colors } from '../../src/theme/colors';
import { sp, radius } from '../../src/theme/spacing';

const SETTINGS_GROUP_1 = [
  { key: 'notifications', label: 'Notifications', iconDesc: 'bell outline' },
  { key: 'budget',        label: 'Budget limits', iconDesc: 'dial gauge' },
  { key: 'stores',        label: 'Connected stores', iconDesc: 'storefront' },
  { key: 'export',        label: 'Export data', iconDesc: 'arrow down tray' },
];

const SETTINGS_GROUP_2 = [
  { key: 'privacy',  label: 'Privacy & security', iconDesc: 'lock outline' },
  { key: 'help',     label: 'Help & support', iconDesc: 'question mark circle' },
  { key: 'terms',    label: 'Terms & conditions', iconDesc: 'document lines' },
];

const FEATURES = [
  'Unlimited receipt storage',
  'AI receipt classification',
  'Expense reports & exports',
  'Priority support',
];

function SettingsRow({ label, iconDesc }: { label: string; iconDesc: string }) {
  return (
    <View style={styles.settingsRow}>
      <View style={styles.settingsIconBlock}>
        <View style={styles.settingsIcon} accessibilityLabel={iconDesc} />
      </View>
      <Text style={styles.settingsLabel}>{label}</Text>
      <View style={styles.chevron} accessibilityLabel="chevron-right" />
    </View>
  );
}

function SettingsGroup({ items }: { items: typeof SETTINGS_GROUP_1 }) {
  return (
    <View style={styles.settingsCard}>
      {items.map((item, i) => (
        <View key={item.key}>
          <SettingsRow label={item.label} iconDesc={item.iconDesc} />
          {i < items.length - 1 && <View style={styles.rowDivider} />}
        </View>
      ))}
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const [notifEnabled, setNotifEnabled] = useState(true);

  const displayName = user?.email?.split('@')[0] ?? 'User';
  const initial = displayName[0]?.toUpperCase() ?? 'U';

  const handleSignOut = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(300)}>
          <Text style={styles.title}>Profile</Text>
        </Animated.View>

        {/* Profile card */}
        <Animated.View entering={FadeInDown.duration(300).delay(60)} style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.displayName}>{displayName}</Text>
            <Text style={styles.email}>{user?.email ?? ''}</Text>
          </View>
          <View style={styles.freeBadge}>
            <Text style={styles.freeBadgeText}>FREE</Text>
          </View>
        </Animated.View>

        {/* Upgrade card */}
        <Animated.View entering={FadeInDown.duration(300).delay(120)} style={styles.upgradeCard}>
          <Text style={styles.upgradeLabel}>UPGRADE TO PRO</Text>
          <Text style={styles.upgradeTitle}>Unlock all features</Text>
          {FEATURES.map((f) => (
            <Text key={f} style={styles.featureItem}>· {f}</Text>
          ))}
          <View style={styles.priceRow}>
            <Text style={styles.price}>AED 18</Text>
            <Text style={styles.priceSub}>/month</Text>
          </View>
          <TouchableOpacity style={styles.upgradeBtn}>
            <Text style={styles.upgradeBtnText}>Upgrade now</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Settings groups */}
        <Animated.View entering={FadeInDown.duration(300).delay(180)}>
          <SettingsGroup items={SETTINGS_GROUP_1} />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(240)}>
          <SettingsGroup items={SETTINGS_GROUP_2} />
        </Animated.View>

        {/* Sign out */}
        <Animated.View entering={FadeInDown.duration(300).delay(300)}>
          <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
            <View style={styles.signOutIcon} accessibilityLabel="sign out door arrow" />
            <Text style={styles.signOutText}>Sign out</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: sp.lg, paddingBottom: 100, gap: sp.md },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, letterSpacing: -0.5, paddingTop: sp.sm },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: sp.md,
    backgroundColor: colors.card, borderRadius: radius.lg, padding: sp.lg,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: '800' },
  displayName: { fontSize: 17, fontWeight: '700', color: colors.text },
  email: { fontSize: 13, color: colors.textSub, marginTop: 2 },
  freeBadge: {
    backgroundColor: colors.blueDim, borderRadius: radius.pill,
    paddingHorizontal: sp.sm, paddingVertical: 3,
  },
  freeBadgeText: { fontSize: 11, fontWeight: '700', color: colors.blue },
  upgradeCard: {
    backgroundColor: '#0D1B2E',
    borderRadius: radius.lg, padding: sp.lg,
    borderWidth: 1, borderColor: 'rgba(0,117,235,0.3)',
  },
  upgradeLabel: { fontSize: 11, fontWeight: '700', color: colors.blue, letterSpacing: 0.6, textTransform: 'uppercase' },
  upgradeTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: sp.xs, marginBottom: sp.sm },
  featureItem: { fontSize: 13, color: colors.textSub, marginBottom: 3 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: sp.md },
  price: { fontSize: 22, fontWeight: '800', color: colors.text },
  priceSub: { fontSize: 14, color: colors.textSub },
  upgradeBtn: {
    backgroundColor: colors.blue, borderRadius: radius.md,
    paddingVertical: 14, alignItems: 'center', marginTop: sp.md,
  },
  upgradeBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  settingsCard: {
    backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden',
  },
  settingsRow: {
    flexDirection: 'row', alignItems: 'center', gap: sp.md,
    paddingHorizontal: sp.lg, paddingVertical: 15,
  },
  settingsIconBlock: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: colors.cardAlt,
    alignItems: 'center', justifyContent: 'center',
  },
  settingsIcon: { width: 18, height: 18, borderRadius: 3, backgroundColor: colors.textSub, opacity: 0.8 },
  settingsLabel: { flex: 1, fontSize: 14, fontWeight: '500', color: colors.text },
  chevron: { width: 14, height: 14, borderRadius: 3, backgroundColor: colors.textMuted },
  rowDivider: { height: 1, backgroundColor: colors.border, marginLeft: 66 },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: sp.sm,
    backgroundColor: colors.redDim,
    borderRadius: radius.md, borderWidth: 1, borderColor: 'rgba(255,59,48,0.2)',
    paddingVertical: 14,
  },
  signOutIcon: { width: 18, height: 18, borderRadius: 3, backgroundColor: colors.red },
  signOutText: { fontSize: 15, fontWeight: '600', color: colors.red },
});
