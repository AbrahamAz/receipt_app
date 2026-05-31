import {
  Modal, View, Text, TouchableWithoutFeedback, ScrollView, StyleSheet,
} from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { sp, radius, shadows } from '../../theme/spacing';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>
      <Animated.View entering={SlideInDown.springify().damping(18)} style={styles.sheet}>
        <View style={styles.handle} />
        {title && <Text style={styles.title}>{title}</Text>}
        <ScrollView showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.7)',
  },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xxl, borderTopRightRadius: radius.xxl,
    borderTopWidth: 1, borderColor: colors.border,
    paddingTop: sp.md, paddingHorizontal: sp.xl, paddingBottom: 40,
    maxHeight: '90%',
    ...shadows.sheet,
  },
  handle: {
    width: 32, height: 3, borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'center', marginBottom: sp.md,
  },
  title: {
    fontSize: 17, fontWeight: '700', color: colors.text,
    textAlign: 'center', marginBottom: sp.md,
  },
});
