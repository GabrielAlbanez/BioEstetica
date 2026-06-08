import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';

export default function FormButton({ title, onPress, loading, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={loading}
      style={[styles.button, style, loading && styles.disabled]}
    >
      <Text style={styles.title}>{loading ? 'Aguarde...' : title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.roseGold,
  },
  disabled: { opacity: 0.75 },
  title: { color: COLORS.white, fontSize: FONTS.md, fontWeight: FONTS.semiBold },
});
