import { AppText as Text } from '../src/components/common/AppText';
import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/common/Screen';
import { AppInput } from '../src/components/common/AppInput';
import { AppButton } from '../src/components/common/AppButton';
import { useAuth } from '../src/hooks/useAuth';
import { COLORS } from '../src/constants/colors';
import { useTranslation } from 'react-i18next';

export default function Register() {
  const { register } = useAuth();
  const { t } = useTranslation();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  }>({});

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!fullName.trim() || fullName.trim().length < 2)
      e.fullName = t('auth.fullNameMin');
    if (!email.trim() || !email.includes('@'))
      e.email = t('auth.emailInvalid');
    if (!password || password.length < 6)
      e.password = t('auth.passwordMin');
    if (password !== confirmPassword)
      e.confirmPassword = t('auth.confirmPasswordMismatch');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      await register(fullName.trim(), email.trim(), password);
      router.replace('/(tabs)/home');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || t('auth.registerFailed');
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll padded backgroundColor={COLORS.background}>

      <View style={styles.header}>
        <Image source={require('../assets/image1.png')} style={{ width: 80, height: 80, borderRadius: 40, marginBottom: 12 }} />
        <Text style={styles.appName}>{t('auth.registerTitle')}</Text>
        <Text style={styles.subtitle}>{t('auth.registerSlogan')}</Text>
      </View>

      <View style={styles.form}>
        <AppInput
          label={t('auth.fullName')}
          placeholder={t('auth.fullNamePlaceholder')}
          value={fullName}
          onChangeText={setFullName}
          autoComplete="name"
          error={errors.fullName}
        />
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
          placeholder={t('auth.passwordMin')}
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
        <AppInput
          label={t('auth.confirmPassword')}
          placeholder={t('auth.confirmPasswordPlaceholder')}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={!showPassword}
          error={errors.confirmPassword}
        />

        {errors.general ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {errors.general}</Text>
          </View>
        ) : null}

        <AppButton
          title={t('auth.createAccount')}
          onPress={handleRegister}
          loading={loading}
          style={styles.registerBtn}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('auth.hasAccount')}</Text>
        <TouchableOpacity onPress={() => router.push('/login')}>
          <Text style={styles.footerLink}>{t('auth.loginLink')}</Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingTop: 36,
    paddingBottom: 32,
  },
  logo: {
    fontSize: 56,
    marginBottom: 10,
  },
  appName: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.green.dark,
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
  registerBtn: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 28,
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
