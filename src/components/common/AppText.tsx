import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';

export const AppText: React.FC<TextProps> = ({ style, ...props }) => (
  <Text style={[styles.base, style]} {...props} />
);

const styles = StyleSheet.create({
  base: {
    color: COLORS.text.primary,
    fontSize: 14,
  },
});
