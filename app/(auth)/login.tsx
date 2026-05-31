import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useAuthStore } from '../../src/stores/authStore';
import { colors } from '../../src/theme/colors';
import { sp, radius } from '../../src/theme/spacing';

export default function LoginScreen() {
  const { signIn, signUp, isLoading } = useAuthStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    try {
      if (mode === 'signin') await signIn(email, password);
      else await signUp(email, password);
    } catch (e: any) {
      setError(e.message ?? 'Authentication failed. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Ambient glow */}
      <View style={styles.glow} pointerEvents="none" />

      <View style={styles.content}>
        {/* Logo placeholder */}
        <View style={styles.logoPlaceholder} accessibilityLabel="tapli-logo" />
        <Text style={styles.tagline}>receipts without the paper</Text>

        {/* Mode toggle */}
        <View style={styles.modeContainer}>
          <TouchableOpacity
            style={[styles.modePill, mode === 'signin' && styles.modePillActive]}
            onPress={() => setMode('signin')}
          >
            <Text style={[styles.modeText, mode === 'signin' && styles.modeTextActive]}>Sign in</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modePill, mode === 'signup' && styles.modePillActive]}
            onPress={() => setMode('signup')}
          >
            <Text style={[styles.modeText, mode === 'signup' && styles.modeTextActive]}>Create account</Text>
          </TouchableOpacity>
        </View>

        {/* Inputs */}
        <TextInput
          style={styles.input}
          placeholder="Email address"
          placeholderTextColor={colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* Primary button */}
        <TouchableOpacity style={styles.primaryBtn} onPress={handleSubmit} disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryBtnText}>
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Social buttons */}
        <View style={styles.socialRow}>
          <TouchableOpacity style={styles.socialBtn}>
            <View style={styles.socialIcon} accessibilityLabel="apple-logo" />
            <Text style={styles.socialText}>Apple</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn}>
            <View style={styles.socialIcon} accessibilityLabel="google-logo" />
            <Text style={styles.socialText}>Google</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  glow: {
    position: 'absolute', top: -100, left: '10%', right: '10%',
    height: 300, borderRadius: 150,
    backgroundColor: colors.blueGlow,
  },
  content: {
    flex: 1, justifyContent: 'flex-end', padding: sp.xxl, paddingBottom: 48,
  },
  logoPlaceholder: {
    width: 120, height: 48, backgroundColor: colors.blue,
    borderRadius: radius.sm, alignSelf: 'center', marginBottom: sp.sm,
  },
  tagline: {
    fontSize: 15, color: colors.textSub, textAlign: 'center', marginBottom: sp.xxl,
  },
  modeContainer: {
    flexDirection: 'row', backgroundColor: colors.card,
    borderRadius: 14, padding: 4, marginBottom: sp.lg,
  },
  modePill: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  modePillActive: { backgroundColor: colors.blue },
  modeText: { fontSize: 14, fontWeight: '600', color: colors.textSub },
  modeTextActive: { color: colors.text },
  input: {
    backgroundColor: colors.card, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: sp.lg, paddingVertical: 15,
    fontSize: 15, color: colors.text, marginBottom: sp.sm,
  },
  errorText: { color: colors.red, fontSize: 13, marginBottom: sp.sm, textAlign: 'center' },
  primaryBtn: {
    backgroundColor: colors.blue, borderRadius: radius.md,
    paddingVertical: 16, alignItems: 'center', marginTop: sp.sm,
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  dividerRow: {
    flexDirection: 'row', alignItems: 'center', marginVertical: sp.lg,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontSize: 13, marginHorizontal: sp.sm },
  socialRow: { flexDirection: 'row', gap: sp.sm },
  socialBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.card, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, paddingVertical: 14, gap: sp.sm,
  },
  socialIcon: { width: 18, height: 18, backgroundColor: colors.textMuted, borderRadius: 4 },
  socialText: { color: colors.text, fontSize: 14, fontWeight: '600' },
});
