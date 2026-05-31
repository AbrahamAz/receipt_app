import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { radius, sp } from '../../theme/spacing';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'ghost' | 'destructive';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

export function Button({
  label, onPress, variant = 'primary',
  loading, disabled, fullWidth, size = 'md', style,
}: ButtonProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => { scale.value = withSpring(0.97, { mass: 0.3 }); };
  const handlePressOut = () => { scale.value = withSpring(1, { mass: 0.3 }); };

  const padV = size === 'sm' ? 10 : size === 'lg' ? 18 : 14;
  const fs = size === 'sm' ? 13 : size === 'lg' ? 16 : 15;

  return (
    <Animated.View style={[animStyle, fullWidth && { width: '100%' }, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={[
          styles.base,
          styles[variant],
          { paddingVertical: padV },
          disabled && styles.disabled,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'primary' ? '#fff' : colors.blue} size="small" />
        ) : (
          <Text style={[styles.text, styles[`${variant}Text`], { fontSize: fs }]}>{label}</Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.md, paddingHorizontal: sp.xxl,
  },
  primary: { backgroundColor: colors.blue },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  destructive: { backgroundColor: colors.redDim, borderWidth: 1, borderColor: 'rgba(255,59,48,0.2)' },
  disabled: { opacity: 0.5 },
  text: { fontWeight: '700' },
  primaryText: { color: '#fff' },
  ghostText: { color: colors.text },
  destructiveText: { color: colors.red },
});
