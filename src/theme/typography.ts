import { TextStyle } from 'react-native';

export const typography: Record<string, TextStyle> = {
  h1:    { fontSize: 32, fontWeight: '800', letterSpacing: -0.8 },
  h2:    { fontSize: 24, fontWeight: '700', letterSpacing: -0.5 },
  h3:    { fontSize: 20, fontWeight: '700', letterSpacing: -0.3 },
  bodyLg:{ fontSize: 16, fontWeight: '500', letterSpacing: -0.2 },
  body:  { fontSize: 14, fontWeight: '400' },
  bodySm:{ fontSize: 13, fontWeight: '400' },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.6, textTransform: 'uppercase' },
  caption:{ fontSize: 11, fontWeight: '500' },
  badge: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  mono:  { fontFamily: 'RobotoMono_400Regular', fontSize: 10, lineHeight: 16 },
  monoBold:{ fontFamily: 'RobotoMono_700Bold', fontSize: 10, fontWeight: '700' },
};
