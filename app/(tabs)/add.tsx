import { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  FadeInDown, FadeIn, useAnimatedStyle, useSharedValue,
  withRepeat, withSequence, withTiming, withSpring, withDelay, Easing,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReceiptStore } from '../../src/stores/receiptStore';
import { PaperReceipt } from '../../src/components/receipt/PaperReceipt';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { sp, radius } from '../../src/theme/spacing';
import { MOCK_RECEIPTS } from '../../src/lib/mockData';
import { Receipt } from '../../src/types/receipt';

type Mode = 'choice' | 'nfc' | 'scan' | 'processing' | 'review' | 'success';

const ADD_OPTIONS = [
  {
    key: 'nfc',
    title: 'NFC Tap',
    sub: 'Instant · Hold near store reader',
    iconDesc: 'nfc phone waves',
    bg: colors.blueDim,
  },
  {
    key: 'scan',
    title: 'Scan paper receipt',
    sub: 'Camera OCR · Any paper receipt',
    iconDesc: 'camera scan',
    bg: colors.greenDim,
  },
  {
    key: 'email',
    title: 'Email receipt',
    sub: 'Forward to receipts@tapli.app',
    iconDesc: 'email envelope',
    bg: colors.purpleDim,
  },
  {
    key: 'manual',
    title: 'Manual entry',
    sub: 'Type in receipt details',
    iconDesc: 'pencil writing',
    bg: colors.orangeDim,
  },
];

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
        {
          borderRadius: 100,
          borderWidth: 1.5,
          borderColor: colors.blue,
        },
        style,
      ]}
    />
  );
}

function ScanLine() {
  const y = useSharedValue(0.05);

  useEffect(() => {
    y.value = withRepeat(
      withSequence(
        withTiming(0.92, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.05, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      ), -1, false,
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    top: `${y.value * 100}%`,
  }));

  return (
    <Animated.View style={[styles.scanLine, style]} />
  );
}

export default function AddScreen() {
  const router = useRouter();
  const { add } = useReceiptStore();
  const [mode, setMode] = useState<Mode>('choice');
  const [reviewReceipt, setReviewReceipt] = useState<Receipt | null>(null);
  const [successReceipt, setSuccessReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    if (mode === 'nfc') {
      const t = setTimeout(() => {
        const receipt = MOCK_RECEIPTS[0];
        setSuccessReceipt(receipt);
        setMode('success');
      }, 2500);
      return () => clearTimeout(t);
    }
    if (mode === 'scan') {
      const t = setTimeout(() => setMode('processing'), 2000);
      return () => clearTimeout(t);
    }
    if (mode === 'processing') {
      const t = setTimeout(() => {
        setReviewReceipt(MOCK_RECEIPTS[1]);
        setMode('review');
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [mode]);

  const handleSave = () => {
    if (reviewReceipt) {
      add({ ...reviewReceipt, id: `r-${Date.now()}` });
      router.push('/(tabs)/receipts');
    }
  };

  if (mode === 'choice') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView style={styles.container} contentContainerStyle={styles.choiceContent}>
          <Animated.View entering={FadeInDown.duration(300)}>
            <Text style={styles.title}>Add receipt</Text>
            <Text style={styles.subtitle}>Choose how to capture</Text>
          </Animated.View>
          {ADD_OPTIONS.map((opt, i) => (
            <Animated.View key={opt.key} entering={FadeInDown.duration(300).delay(i * 60)}>
              <TouchableOpacity style={styles.optionRow} onPress={() => setMode(opt.key as Mode)}>
                <View style={[styles.optionIconBlock, { backgroundColor: opt.bg }]}>
                  <View style={styles.optionIcon} accessibilityLabel={opt.iconDesc} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.optionTitle}>{opt.title}</Text>
                  <Text style={styles.optionSub}>{opt.sub}</Text>
                </View>
                <View style={styles.chevron} accessibilityLabel="chevron-right" />
              </TouchableOpacity>
            </Animated.View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (mode === 'nfc') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centredContainer}>
          <View style={styles.nfcOuter}>
            <RippleRing delay={0} />
            <RippleRing delay={500} />
            <RippleRing delay={1000} />
            <View style={styles.nfcInner}>
              <View style={styles.nfcIcon} accessibilityLabel="nfc-phone" />
              <Text style={styles.nfcScanning}>SCANNING...</Text>
            </View>
          </View>
          <Text style={styles.nfcTitle}>Hold near reader</Text>
          <Text style={styles.nfcBody}>Keep your phone near the NFC pad at checkout</Text>
          <Button
            label="Cancel"
            variant="ghost"
            onPress={() => setMode('choice')}
            style={styles.cancelBtn}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (mode === 'scan') {
    return (
      <View style={styles.scanScreen}>
        {/* Simulated camera */}
        <View style={styles.cameraView}>
          {/* Grid overlay */}
          <View style={styles.gridOverlay} />
          {/* Scan frame corners */}
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
          <ScanLine />
        </View>
        <View style={styles.scanBar}>
          <Button label="Cancel" variant="ghost" onPress={() => setMode('choice')} fullWidth />
        </View>
      </View>
    );
  }

  if (mode === 'processing') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centredContainer}>
          <View style={styles.processingIcon} accessibilityLabel="processing" />
          <Text style={styles.processingText}>Processing with AI...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (mode === 'review' && reviewReceipt) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.reviewContent}>
          <View style={styles.reviewHeader}>
            <TouchableOpacity onPress={() => setMode('scan')}>
              <View style={styles.backIcon} accessibilityLabel="back" />
            </TouchableOpacity>
            <Text style={styles.reviewTitle}>Review & confirm</Text>
          </View>
          <View style={styles.reviewNotice}>
            <Text style={styles.reviewNoticeText}>Receipt detected — please review before saving</Text>
          </View>
          <PaperReceipt receipt={reviewReceipt} />
          <View style={styles.reviewActions}>
            <Button
              label="Retake"
              variant="ghost"
              onPress={() => setMode('scan')}
              style={{ flex: 1 }}
            />
            <Button
              label="Save receipt"
              onPress={handleSave}
              style={{ flex: 2 }}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (mode === 'success' && successReceipt) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <Animated.View entering={FadeIn} style={styles.successContainer}>
          <View style={styles.successIcon} accessibilityLabel="checkmark" />
          <Text style={styles.successTitle}>Receipt claimed!</Text>
          <Text style={styles.successMerchant}>{successReceipt.merchant_name}</Text>
          <Text style={styles.successAmount}>
            {successReceipt.currency} {successReceipt.total.toFixed(2)}
          </Text>
          <Button
            label="View receipt"
            onPress={() => router.push(`/receipt/${successReceipt.id}` as any)}
            fullWidth
            style={styles.successBtn}
          />
          <Button
            label="Done"
            variant="ghost"
            onPress={() => { setMode('choice'); router.push('/(tabs)/receipts'); }}
            fullWidth
          />
        </Animated.View>
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  choiceContent: { padding: sp.lg, paddingBottom: 100, gap: sp.md },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: colors.textSub, marginBottom: sp.md },
  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.card, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    padding: sp.lg, gap: sp.md,
  },
  optionIconBlock: {
    width: 52, height: 52, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  optionIcon: { width: 24, height: 24, borderRadius: 4, backgroundColor: colors.text, opacity: 0.8 },
  optionTitle: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: 3 },
  optionSub: { fontSize: 13, color: colors.textSub },
  chevron: { width: 14, height: 14, borderRadius: 3, backgroundColor: colors.textMuted },
  centredContainer: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: sp.xxl, gap: sp.lg,
  },
  nfcOuter: {
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: colors.blueDim, borderWidth: 2, borderColor: colors.blue,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: sp.lg,
  },
  nfcInner: { alignItems: 'center', gap: sp.sm },
  nfcIcon: { width: 80, height: 80, borderRadius: 12, backgroundColor: colors.blue, opacity: 0.9 },
  nfcScanning: { fontSize: 11, fontWeight: '700', color: colors.blue, letterSpacing: 1 },
  nfcTitle: { fontSize: 24, fontWeight: '700', color: colors.text, letterSpacing: -0.48, textAlign: 'center' },
  nfcBody: { fontSize: 14, color: colors.textSub, textAlign: 'center', lineHeight: 22 },
  cancelBtn: { marginTop: sp.md, paddingHorizontal: 32 },
  scanScreen: { flex: 1, backgroundColor: '#111' },
  cameraView: { flex: 1, position: 'relative', overflow: 'hidden' },
  gridOverlay: {
    ...StyleSheet.absoluteFill,
    borderWidth: 0,
  },
  corner: {
    position: 'absolute', width: 28, height: 28,
    borderColor: colors.blue, zIndex: 10,
  },
  cornerTL: { top: '20%', left: '15%', borderTopWidth: 3, borderLeftWidth: 3 },
  cornerTR: { top: '20%', right: '15%', borderTopWidth: 3, borderRightWidth: 3 },
  cornerBL: { bottom: '20%', left: '15%', borderBottomWidth: 3, borderLeftWidth: 3 },
  cornerBR: { bottom: '20%', right: '15%', borderBottomWidth: 3, borderRightWidth: 3 },
  scanLine: {
    position: 'absolute', left: '15%', right: '15%', height: 2,
    backgroundColor: colors.blue, opacity: 0.7,
  },
  scanBar: { padding: sp.lg, backgroundColor: colors.bg },
  processingIcon: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: colors.blueDim, borderWidth: 2, borderColor: colors.blue,
    marginBottom: sp.lg,
  },
  processingText: { fontSize: 16, color: colors.textSub },
  reviewContent: { padding: sp.lg, paddingBottom: 100, gap: sp.md },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: sp.md, paddingTop: sp.sm },
  backIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card },
  reviewTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  reviewNotice: {
    backgroundColor: colors.greenDim, borderRadius: radius.md,
    borderWidth: 1, borderColor: 'rgba(0,210,106,0.2)',
    padding: sp.md,
  },
  reviewNoticeText: { fontSize: 13, color: colors.green },
  reviewActions: { flexDirection: 'row', gap: sp.sm },
  successContainer: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: sp.xxl, gap: sp.md,
  },
  successIcon: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.greenDim, borderWidth: 2, borderColor: colors.green,
    marginBottom: sp.sm,
  },
  successTitle: { fontSize: 24, fontWeight: '700', color: colors.text },
  successMerchant: { fontSize: 15, color: colors.textSub },
  successAmount: { fontSize: 22, fontWeight: '700', color: colors.blue },
  successBtn: { marginTop: sp.md },
});
