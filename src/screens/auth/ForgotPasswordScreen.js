import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import * as z from 'zod';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import FormInput from '../../components/inputs/FormInput';
import FormButton from '../../components/inputs/FormButton';
import AlertBox from '../../components/ui/AlertBox';
import { forgotPassword } from '../../services/authService';

const forgotPasswordSchema = z.object({
  email: z.string().email('Informe um e-mail válido').nonempty('O e-mail é obrigatório'),
});

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState('success');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    const result = forgotPasswordSchema.safeParse({ email });
    if (!result.success) {
      setErrors({ email: result.error.formErrors.fieldErrors.email?.[0] });
      setStatusMessage('');
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      const response = await forgotPassword(email);
      setStatusMessage(response.message || 'Enviamos o link de recuperação para o seu e-mail.');
      setStatusType('success');
    } catch (error) {
      setStatusType('error');
      setStatusMessage(error.message || 'Não foi possível enviar o e-mail de recuperação.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Recuperar senha</Text>
        <Text style={styles.subtitle}>Informe o e-mail da conta para receber as instruções.</Text>

        <AlertBox message={statusMessage} type={statusType} />

        <FormInput
          label="E-mail"
          placeholder="seu@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
        />

        <FormButton title="Enviar link" onPress={handleSubmit} loading={loading} />

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.linkWrapper}>
          <Text style={styles.link}>Voltar ao login</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.blush,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    gap: SPACING.md,
    shadowColor: COLORS.roseGold,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 8,
  },
  title: { fontSize: FONTS.xl, fontWeight: FONTS.semiBold, color: COLORS.dark },
  subtitle: { color: COLORS.gray, fontSize: FONTS.sm, lineHeight: 22 },
  linkWrapper: { marginTop: SPACING.sm, alignItems: 'center' },
  link: { color: COLORS.roseGold, textDecorationLine: 'underline', fontSize: FONTS.sm },
});
