import { View, ViewStyle, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

interface IconProps {
  name: string;
  size?: number;
  tint?: string;
  style?: ViewStyle;
}

export function Icon({ name, size = 24, tint = colors.text, style }: IconProps) {
  return (
    <View
      style={[
        styles.placeholder,
        { width: size, height: size, backgroundColor: tint, borderRadius: size * 0.15 },
        style,
      ]}
      accessibilityLabel={name}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: { opacity: 0.7 },
});
