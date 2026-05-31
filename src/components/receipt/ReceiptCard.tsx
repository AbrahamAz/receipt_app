import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Receipt } from '../../types/receipt';
import { CATEGORIES } from '../../theme/categories';
import { colors } from '../../theme/colors';
import { sp, radius } from '../../theme/spacing';
import { Badge } from '../ui/Badge';

interface ReceiptCardProps {
  receipt: Receipt;
  onPress?: () => void;
  isLast?: boolean;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function ReceiptCard({ receipt, onPress, isLast }: ReceiptCardProps) {
  const scale = useSharedValue(1);
  const bg = useSharedValue(0);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: bg.value === 1 ? colors.cardHover : colors.card,
  }));

  const cat = CATEGORIES[receipt.category] ?? CATEGORIES.other;

  return (
    <Animated.View style={[animStyle, !isLast && styles.border]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.99, { mass: 0.3 }); bg.value = 1; }}
        onPressOut={() => { scale.value = withSpring(1, { mass: 0.3 }); bg.value = 0; }}
        style={styles.row}
        activeOpacity={1}
      >
        {/* Category icon block */}
        <View style={[styles.iconBlock, { backgroundColor: cat.bg }]}>
          <View
            style={[styles.iconPlaceholder, { backgroundColor: cat.color }]}
            accessibilityLabel={cat.iconDesc}
          />
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {receipt.merchant_short ?? receipt.merchant_name}
          </Text>
          <View style={styles.metaRow}>
            <Text style={styles.date}>{formatDate(receipt.purchased_at)}</Text>
            <Text style={styles.dot}> · </Text>
            <Text style={[styles.catLabel, { color: cat.color }]}>{cat.label}</Text>
          </View>
        </View>

        {/* Amount + badge */}
        <View style={styles.right}>
          <Text style={styles.amount}>
            -{receipt.currency} {receipt.total.toFixed(2)}
          </Text>
          {receipt.delivery_method && (
            <Badge type="method" method={receipt.delivery_method} />
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  border: { borderBottomWidth: 1, borderBottomColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', padding: sp.md, paddingHorizontal: sp.lg },
  iconBlock: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  iconPlaceholder: { width: 22, height: 22, borderRadius: 4, opacity: 0.9 },
  info: { flex: 1, marginLeft: 14 },
  name: { fontSize: 15, fontWeight: '500', color: colors.text, marginBottom: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  date: { fontSize: 12, color: colors.textSub },
  dot: { fontSize: 12, color: colors.textMuted },
  catLabel: { fontSize: 12 },
  right: { alignItems: 'flex-end', gap: 4 },
  amount: { fontSize: 15, fontWeight: '600', color: colors.text },
});
