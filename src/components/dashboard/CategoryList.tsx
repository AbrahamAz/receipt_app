import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue, withDelay, withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { colors } from '../../theme/colors';
import { CATEGORIES, CategoryKey } from '../../theme/categories';
import { Receipt } from '../../types/receipt';

interface CategoryListProps {
  receipts: Receipt[];
}

function CategoryRow({
  catKey, amount, percent, index,
}: { catKey: CategoryKey; amount: number; percent: number; index: number }) {
  const width = useSharedValue(0);
  const cat = CATEGORIES[catKey];

  useEffect(() => {
    width.value = withDelay(index * 80, withTiming(percent, { duration: 500 }));
  }, [percent]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={[styles.iconBlock, { backgroundColor: cat.bg }]}>
          <View
            style={[styles.icon, { backgroundColor: cat.color }]}
            accessibilityLabel={cat.iconDesc}
          />
        </View>
        <Text style={styles.label}>{cat.label}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>AED {amount.toFixed(0)}</Text>
      </View>
      <View style={styles.barTrack}>
        <Animated.View style={[styles.bar, { backgroundColor: cat.color }, barStyle]} />
      </View>
    </View>
  );
}

export function CategoryList({ receipts }: CategoryListProps) {
  const grouped: Partial<Record<CategoryKey, number>> = {};
  for (const r of receipts) {
    grouped[r.category] = (grouped[r.category] ?? 0) + r.total;
  }

  const sorted = (Object.entries(grouped) as [CategoryKey, number][])
    .sort((a, b) => b[1] - a[1]);
  const max = sorted[0]?.[1] ?? 1;

  return (
    <View style={styles.container}>
      {sorted.map(([key, amt], i) => (
        <CategoryRow
          key={key}
          catKey={key}
          amount={amt}
          percent={(amt / max) * 100}
          index={i}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  row: { gap: 6 },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  right: { position: 'absolute', right: 0, top: 0 },
  iconBlock: {
    width: 28, height: 28, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  icon: { width: 14, height: 14, borderRadius: 3, opacity: 0.9 },
  label: { fontSize: 13, color: colors.text, fontWeight: '500' },
  amount: { fontSize: 13, color: colors.text, fontWeight: '600' },
  barTrack: {
    height: 4, backgroundColor: colors.border,
    borderRadius: 2, overflow: 'hidden', marginTop: 4,
  },
  bar: { height: 4, borderRadius: 2 },
});
