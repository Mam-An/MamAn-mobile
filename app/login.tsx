import { AppText as Text } from '../src/components/common/AppText';
import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert, Image } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/common/Screen';
import { AppInput } from '../src/components/common/AppInput';
import { AppButton } from '../src/components/common/AppButton';
import { useAuth } from '../src/hooks/useAuth';
import { COLORS } from '../src/constants/colors';
import { useTranslation } from 'react-i18next';

export default function Login() {
  const { login } = useAuth();
  const { t } = useTranslation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};
    if (!email.trim()) newErrors.email = t('auth.emailRequired');
    else if (!email.includes('@')) newErrors.email = t('auth.emailInvalid');
    if (!password) newErrors.password = t('auth.passwordRequired');
    else if (password.length < 6) newErrors.password = t('auth.passwordMin');
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      await login(email.trim(), password);
      router.replace('/(tabs)/home');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || t('auth.loginFailed');
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll padded backgroundColor={COLORS.background}>

      <View style={styles.header}>
        <Image source={require('../assets/image1.png')} style={{ width: 80, height: 80, borderRadius: 40, marginBottom: 12 }} />
        <Text style={styles.appName}>{t('auth.appName')}</Text>
        <Text style={styles.subtitle}>{t('auth.appSlogan')}</Text>
      </View>

      <View style={styles.form}>
        <AppInput
          label={t('auth.email')}
          placeholder={t('auth.emailPlaceholder')}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoComplete="email"
          error={errors.email}
        />

        <AppInput
          label={t('auth.password')}
          placeholder={t('auth.passwordPlaceholder')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          error={errors.password}
          rightIcon={
            <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
              <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          }
        />

        {errors.general ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {errors.general}</Text>
          </View>
        ) : null}

        <AppButton
          title={t('auth.loginBtn')}
          onPress={handleLogin}
          loading={loading}
          style={styles.loginBtn}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('auth.noAccount')}</Text>
        <TouchableOpacity onPress={() => router.push('/register')}>
          <Text style={styles.footerLink}>{t('auth.registerLink')}</Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingTop: 48,
    paddingBottom: 40,
  },
  logo: {
    fontSize: 64,
    marginBottom: 12,
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.green.dark,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.text.muted,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 24,
  },
  form: {
    flex: 1,
  },
  eyeIcon: {
    fontSize: 18,
  },
  errorBox: {
    backgroundColor: '#FFF0F0',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
  },
  loginBtn: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  footerText: {
    color: COLORS.text.muted,
    fontSize: 14,
  },
  footerLink: {
    color: COLORS.green.main,
    fontWeight: '600',
    fontSize: 14,
  },
});
