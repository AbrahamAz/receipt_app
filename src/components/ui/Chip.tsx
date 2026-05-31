import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/spacing';

interface ChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
}

export function Chip({ label, active, onPress }: ChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active ? styles.chipActive : styles.chipInactive]}
    >
      <Text style={[styles.label, active ? styles.labelActive : styles.labelInactive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 7,
  },
  chipActive: { backgroundColor: colors.blue },
  chipInactive: {
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
  },
  label: { fontSize: 12, fontWeight: '600' },
  labelActive: { color: '#fff' },
  labelInactive: { color: colors.textSub },
});
