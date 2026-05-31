import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue, withTiming, withDelay,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { colors } from '../../theme/colors';

interface BarData { day: string; amt: number; }

interface BarChartProps {
  data: BarData[];
  activeIndex?: number;
  onBarPress?: (index: number) => void;
}

function AnimatedBar({
  percent, isActive, index, onPress,
}: { percent: number; isActive: boolean; index: number; onPress: () => void }) {
  const height = useSharedValue(0);

  useEffect(() => {
    height.value = withDelay(index * 50, withTiming(percent, { duration: 500 }));
  }, [percent]);

  const style = useAnimatedStyle(() => ({
    height: `${height.value}%`,
  }));

  return (
    <TouchableOpacity onPress={onPress} style={styles.barWrapper} activeOpacity={0.8}>
      <View style={styles.barTrack}>
        <Animated.View
          style={[
            styles.bar,
            { backgroundColor: isActive ? colors.blue : 'rgba(255,255,255,0.08)' },
            style,
          ]}
        />
      </View>
    </TouchableOpacity>
  );
}

export function BarChart({ data, activeIndex = 5, onBarPress }: BarChartProps) {
  const [selected, setSelected] = useState(activeIndex);
  const max = Math.max(...data.map((d) => d.amt), 1);

  const handlePress = (i: number) => {
    setSelected(i);
    onBarPress?.(i);
  };

  return (
    <View>
      <View style={styles.chartArea}>
        {data.map((d, i) => (
          <AnimatedBar
            key={i}
            percent={(d.amt / max) * 100}
            isActive={i === selected}
            index={i}
            onPress={() => handlePress(i)}
          />
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((d, i) => (
          <Text
            key={i}
            style={[styles.dayLabel, i === selected && styles.dayLabelActive]}
          >
            {d.day}
          </Text>
        ))}
      </View>
      <View style={[styles.readout]}>
        <Text style={styles.readoutText}>
          {data[selected]?.day}  AED {data[selected]?.amt}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chartArea: {
    flexDirection: 'row', height: 90, alignItems: 'flex-end', gap: 6,
  },
  barWrapper: { flex: 1, height: '100%' },
  barTrack: { flex: 1, justifyContent: 'flex-end' },
  bar: { borderRadius: 6, width: '100%', minHeight: 4 },
  labels: {
    flexDirection: 'row', marginTop: 6, gap: 6,
  },
  dayLabel: {
    flex: 1, textAlign: 'center', fontSize: 10,
    color: colors.textMuted, fontWeight: '500',
  },
  dayLabelActive: { color: colors.blue, fontWeight: '700' },
  readout: {
    marginTop: 8, backgroundColor: colors.cardAlt,
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  readoutText: { fontSize: 12, color: colors.text, fontWeight: '500' },
});
