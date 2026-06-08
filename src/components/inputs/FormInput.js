import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function FormInput({ label, error, secureTextEntry, ...props }) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={COLORS.gray}
        style={[styles.input, error && styles.errorInput]}
        secureTextEntry={secureTextEntry}
        {...props}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: '100%' },
  label: { marginBottom: SPACING.xs, color: COLORS.dark, fontSize: FONTS.sm },
  input: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    fontSize: FONTS.md,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    color: COLORS.dark,
    ...SHADOWS.soft,
  },
  errorInput: { borderColor: COLORS.error },
  errorText: { marginTop: SPACING.xs, color: COLORS.error, fontSize: FONTS.xs },
});
