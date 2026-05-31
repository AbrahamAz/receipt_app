import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, {
  FadeIn, useSharedValue, withRepeat, withTiming, withDelay,
  useAnimatedStyle, Easing,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { claimReceipt } from '../../src/lib/nfc';
import { useReceiptStore } from '../../src/stores/receiptStore';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { sp } from '../../src/theme/spacing';
import { Receipt } from '../../src/types/receipt';

type ClaimState = 'loading' | 'success' | 'error';

function RippleRing({ delay }: { delay: number }) {
  const scale = useSharedValue(0.6);
  const opacity = useSharedValue(0.8);

  useEffect(() => {
    scale.value = withDelay(delay, withRepeat(
      withTiming(2.8, { duration: 2000, easing: Easing.out(Easing.ease) }), -1, false,
    ));
    opacity.value = withDelay(delay, withRepeat(
      withTiming(0, { duration: 2000, easing: Easing.out(Easing.ease) }), -1, false,
    ));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { borderRadius: 100, borderWidth: 1.5, borderColor: colors.blue },
        style,
      ]}
    />
  );
}

export default function ClaimScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const router = useRouter();
  const { add } = useReceiptStore();
  const [state, setState] = useState<ClaimState>('loading');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    if (!token) { setState('error'); setError('Invalid claim link'); return; }

    claimReceipt(token)
      .then((r) => {
        add(r);
        setReceipt(r);
        setState('success');
        setTimeout(() => {
          router.replace(`/receipt/${r.id}` as any);
        }, 2000);
      })
      .catch((e) => {
        setState('error');
        setError(e?.message ?? 'Receipt not found or already claimed');
      });
  }, [token]);

  if (state === 'loading') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centred}>
          <View style={styles.nfcOuter}>
            <RippleRing delay={0} />
            <RippleRing delay={500} />
            <RippleRing delay={1000} />
            <View style={styles.nfcIcon} accessibilityLabel="nfc-phone" />
          </View>
          <Text style={styles.loadingTitle}>Connecting...</Text>
          <Text style={styles.loadingBody}>Claiming your receipt</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (state === 'success' && receipt) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Animated.View entering={FadeIn} style={styles.centred}>
          <View style={styles.successIcon} accessibilityLabel="checkmark" />
          <Text style={styles.successTitle}>Receipt claimed!</Text>
          <Text style={styles.successSub}>{receipt.merchant_name}</Text>
          <Text style={styles.successAmount}>
            {receipt.currency} {receipt.total.toFixed(2)}
          </Text>
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.centred}>
        <View style={styles.errorIcon} accessibilityLabel="error" />
        <Text style={styles.errorTitle}>Could not claim receipt</Text>
        <Text style={styles.errorBody}>{error}</Text>
        <Button
          label="Back to home"
          onPress={() => router.replace('/(tabs)')}
          style={{ marginTop: sp.lg }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  centred: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: sp.xxl, gap: sp.lg },
  nfcOuter: {
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: colors.blueDim, borderWidth: 2, borderColor: colors.blue,
    alignItems: 'center', justifyContent: 'center', marginBottom: sp.lg,
  },
  nfcIcon: { width: 64, height: 64, borderRadius: 10, backgroundColor: colors.blue, opacity: 0.9 },
  loadingTitle: { fontSize: 22, fontWeight: '700', color: colors.text },
  loadingBody: { fontSize: 14, color: colors.textSub },
  successIcon: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.greenDim, borderWidth: 2, borderColor: colors.green,
  },
  successTitle: { fontSize: 24, fontWeight: '700', color: colors.text },
  successSub: { fontSize: 15, color: colors.textSub },
  successAmount: { fontSize: 22, fontWeight: '700', color: colors.blue },
  errorIcon: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.redDim, borderWidth: 2, borderColor: colors.red,
  },
  errorTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  errorBody: { fontSize: 14, color: colors.textSub, textAlign: 'center' },
});
