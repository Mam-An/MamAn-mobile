import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  ViewStyle,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTimeTheme } from '../../contexts/TimeThemeContext';

interface ScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  scroll?: boolean;
  padded?: boolean;
  backgroundColor?: string;

  edges?: ('top' | 'bottom' | 'left' | 'right')[];

  extraBottomPad?: number;
}

export const Screen: React.FC<ScreenProps> = ({
  children,
  style,
  scroll = false,
  padded = true,
  backgroundColor,
  edges = ['top'],
  extraBottomPad = 16,
}) => {
  const { colors, isNight } = useTimeTheme();
  const insets = useSafeAreaInsets();

  const bg = backgroundColor ?? colors.background;

  const barStyle = isNight ? 'light-content' : 'dark-content';

  const inner = (
    <View
      style={[
        styles.inner,
        padded && styles.padded,
        style,
      ]}
    >
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]} edges={edges}>
      <StatusBar barStyle={barStyle} backgroundColor={bg} />
      {scroll ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: insets.bottom + extraBottomPad },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {inner}
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  inner: { flex: 1 },
  padded: { paddingHorizontal: 24 },
  scrollContent: { flexGrow: 1 },
});
