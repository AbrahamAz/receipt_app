import { View, Text, StyleSheet } from 'react-native';
import { CATEGORIES, CategoryKey } from '../../theme/categories';
import { DeliveryMethod } from '../../types/receipt';

interface CategoryBadgeProps {
  type: 'category';
  category: CategoryKey;
}

interface MethodBadgeProps {
  type: 'method';
  method: DeliveryMethod;
}

type BadgeProps = CategoryBadgeProps | MethodBadgeProps;

const METHOD_STYLES: Record<DeliveryMethod, { bg: string; color: string; label: string }> = {
  nfc:    { bg: 'rgba(0,117,235,0.12)',    color: '#0075EB', label: 'NFC'    },
  qr:     { bg: 'rgba(0,210,106,0.12)',    color: '#00D26A', label: 'QR'     },
  scan:   { bg: 'rgba(255,149,0,0.12)',    color: '#FF9500', label: 'SCAN'   },
  email:  { bg: 'rgba(175,82,222,0.12)',   color: '#AF52DE', label: 'EMAIL'  },
  manual: { bg: 'rgba(255,255,255,0.07)',  color: 'rgba(255,255,255,0.4)', label: 'MANUAL' },
};

export function Badge(props: BadgeProps) {
  if (props.type === 'method') {
    const m = METHOD_STYLES[props.method];
    return (
      <View style={[styles.badge, { backgroundColor: m.bg }]}>
        <Text style={[styles.methodText, { color: m.color }]}>{m.label}</Text>
      </View>
    );
  }

  const cat = CATEGORIES[props.category];
  return (
    <View style={[styles.badge, { backgroundColor: cat.bg }]}>
      <Text style={[styles.categoryText, { color: cat.color }]}>{cat.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 20, paddingHorizontal: 9, paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  methodText: {
    fontSize: 10, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase',
  },
  categoryText: {
    fontSize: 11, fontWeight: '700',
  },
});
