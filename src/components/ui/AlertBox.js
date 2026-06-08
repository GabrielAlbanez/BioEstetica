import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';

export default function AlertBox({ message, type = 'error' }) {
  if (!message) return null;
  const backgroundColor = type === 'success' ? COLORS.mint : COLORS.peach;
  const borderColor = type === 'success' ? COLORS.success : COLORS.error;
  const textColor = type === 'success' ? COLORS.dark : COLORS.dark;

  return (
    <View style={[styles.box, { backgroundColor, borderColor }]}> 
      <Text style={[styles.text, { color: textColor }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  text: { fontSize: FONTS.sm, lineHeight: 20 },
});
