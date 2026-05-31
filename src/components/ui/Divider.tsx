import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';

interface DividerProps {
  variant?: 'solid' | 'dashed';
  style?: ViewStyle;
}

export function Divider({ variant = 'solid', style }: DividerProps) {
  if (variant === 'dashed') {
    return (
      <View style={[styles.dashedContainer, style]}>
        {Array.from({ length: 30 }).map((_, i) => (
          <View key={i} style={styles.dash} />
        ))}
      </View>
    );
  }
  return <View style={[styles.solid, style]} />;
}

const styles = StyleSheet.create({
  solid: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
  dashedContainer: {
    flexDirection: 'row', alignItems: 'center',
    height: 1, marginVertical: 8, overflow: 'hidden',
  },
  dash: {
    width: 6, height: 1, backgroundColor: colors.border, marginRight: 4,
  },
});
