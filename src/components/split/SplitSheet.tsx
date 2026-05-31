import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import Animated, {
  FadeIn, useAnimatedStyle, useSharedValue, withSpring,
} from 'react-native-reanimated';
import { BottomSheet } from '../ui/BottomSheet';
import { Button } from '../ui/Button';
import { colors } from '../../theme/colors';
import { sp, radius } from '../../theme/spacing';

interface Participant {
  name: string;
  amount: string;
}

interface SplitSheetProps {
  visible: boolean;
  onClose: () => void;
  merchantName: string;
  total: number;
  currency: string;
}

const AVATAR_COLORS = [colors.blue, colors.purple, colors.green, colors.orange];

export function SplitSheet({ visible, onClose, merchantName, total, currency }: SplitSheetProps) {
  const [participants, setParticipants] = useState<Participant[]>([
    { name: 'You', amount: (total / 2).toFixed(2) },
    { name: 'Friend', amount: (total / 2).toFixed(2) },
  ]);
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    setSent(true);
  };

  const handleClose = () => {
    setSent(false);
    onClose();
  };

  const addPerson = () => {
    if (participants.length >= 6) return;
    setParticipants((p) => [...p, { name: `Person ${p.length + 1}`, amount: '0.00' }]);
  };

  const updateAmount = (i: number, val: string) => {
    setParticipants((p) => p.map((pp, idx) => idx === i ? { ...pp, amount: val } : pp));
  };

  const updateName = (i: number, val: string) => {
    setParticipants((p) => p.map((pp, idx) => idx === i ? { ...pp, name: val } : pp));
  };

  return (
    <BottomSheet visible={visible} onClose={handleClose} title="Split receipt">
      {sent ? (
        <Animated.View entering={FadeIn} style={styles.successState}>
          <View
            style={styles.successIcon}
            accessibilityLabel="checkmark success"
          />
          <Text style={styles.successTitle}>Split sent!</Text>
          <Text style={styles.successSub}>Your friends have been notified</Text>
          <Button label="Done" onPress={handleClose} fullWidth style={styles.doneBtn} />
        </Animated.View>
      ) : (
        <>
          <Text style={styles.subtitle}>
            {merchantName} · {currency} {total.toFixed(2)}
          </Text>

          {participants.map((p, i) => (
            <View key={i} style={styles.participantRow}>
              <View style={[styles.avatar, { backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length] }]}>
                <Text style={styles.avatarText}>{p.name[0]?.toUpperCase()}</Text>
              </View>
              <TextInput
                style={styles.nameInput}
                value={p.name}
                onChangeText={(v) => updateName(i, v)}
                placeholderTextColor={colors.textMuted}
              />
              <View style={styles.amountBlock}>
                <Text style={styles.currencyLabel}>{currency}</Text>
                <TextInput
                  style={styles.amountInput}
                  value={p.amount}
                  onChangeText={(v) => updateAmount(i, v)}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
          ))}

          <TouchableOpacity style={styles.addBtn} onPress={addPerson}>
            <Text style={styles.addBtnText}>+ Add person</Text>
          </TouchableOpacity>

          <Button
            label="Send split request"
            onPress={handleSend}
            fullWidth
            style={styles.sendBtn}
          />
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  subtitle: { fontSize: 13, color: colors.textSub, textAlign: 'center', marginBottom: sp.lg },
  participantRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: sp.sm, marginBottom: sp.sm,
  },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  nameInput: {
    flex: 1, fontSize: 14, fontWeight: '500', color: colors.text,
  },
  amountBlock: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.cardAlt, borderRadius: 10,
    paddingHorizontal: sp.md, paddingVertical: sp.sm, gap: 4,
  },
  currencyLabel: { fontSize: 12, color: colors.textMuted },
  amountInput: {
    fontSize: 14, fontWeight: '600', color: colors.text,
    minWidth: 60, textAlign: 'right',
  },
  addBtn: {
    backgroundColor: colors.cardAlt, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    paddingVertical: 14, alignItems: 'center', marginBottom: sp.sm,
  },
  addBtnText: { color: colors.textSub, fontSize: 14, fontWeight: '500' },
  sendBtn: { marginTop: sp.sm },
  successState: { alignItems: 'center', paddingVertical: sp.xxl, gap: sp.md },
  successIcon: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: colors.greenDim, borderWidth: 2, borderColor: colors.green,
  },
  successTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  successSub: { fontSize: 13, color: colors.textSub },
  doneBtn: { marginTop: sp.sm },
});
