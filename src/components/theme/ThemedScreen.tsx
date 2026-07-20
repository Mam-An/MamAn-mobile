import React from 'react';
import { View, StyleSheet, ViewStyle, StatusBar, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTimeTheme } from '../../contexts/TimeThemeContext';
import { NightSkyOverlay } from './NightSkyOverlay';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  showNightEffects?: boolean;
  nightEffectIntensity?: 'low' | 'normal';

  avoidKeyboard?: boolean;

  forceNightMode?: boolean;
}

export const ThemedScreen: React.FC<Props> = ({
  children,
  style,
  showNightEffects = false,
  nightEffectIntensity = 'normal',
  avoidKeyboard = true,
  forceNightMode = false,
}) => {
  const timeTheme = useTimeTheme();
  const insets = useSafeAreaInsets();

  const isNight = forceNightMode ? true : timeTheme.isNight;
  const colors = forceNightMode ? { ...timeTheme.colors, background: '#121F17' } : timeTheme.colors;
  const settings = timeTheme.settings;

  const shouldShowStars =
    showNightEffects &&
    isNight &&
    (forceNightMode || settings.enableNightEffects);

  const barStyle = isNight ? 'light-content' : 'dark-content';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top,
        },
        style,
      ]}
    >
      <StatusBar barStyle={barStyle} backgroundColor={colors.background} />
      {shouldShowStars && (
        <NightSkyOverlay intensity={nightEffectIntensity} />
      )}
      {avoidKeyboard ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          {children}
        </KeyboardAvoidingView>
      ) : (
        children
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
});
