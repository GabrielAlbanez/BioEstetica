import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import * as z from 'zod';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import FormInput from '../../components/inputs/FormInput';
import FormButton from '../../components/inputs/FormButton';
import AlertBox from '../../components/ui/AlertBox';
import useAppStore from '../../store/AppContext';

const loginSchema = z.object({
  email: z.string().email('Informe um e-mail válido').nonempty('O e-mail é obrigatório'),
  password: z.string().min(6, 'A senha precisa ter pelo menos 6 caracteres'),
});

export default function LoginScreen({ navigation }) {
  const { signIn, loadingAction } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secureText, setSecureText] = useState(true);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState('error');

  async function handleLogin() {
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors = result.error.formErrors.fieldErrors;
      setErrors({ email: fieldErrors.email?.[0], password: fieldErrors.password?.[0] });
      setStatusMessage('Corrija os campos em destaque.');
      setStatusType('error');
      return;
    }

    setErrors({});
    setStatusMessage('');
    try {
      await signIn({ email, password });
      // Navegação automática quando isAuthenticated muda
    } catch (error) {
      setStatusType('error');
      setStatusMessage(error.message || 'E-mail ou senha inválidos.');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.card}>
        <Text style={styles.logo}>✦ Bioestética</Text>
        <Text style={styles.title}>Acesse sua conta</Text>
        <Text style={styles.subtitle}>Faça login para continuar no app.</Text>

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
        <FormInput
          label="Senha"
          placeholder="••••••••"
          secureTextEntry={secureText}
          value={password}
          onChangeText={setPassword}
          error={errors.password}
        />

        <TouchableOpacity onPress={() => setSecureText((prev) => !prev)} style={styles.passwordToggle}>
          <Text style={styles.toggleText}>{secureText ? 'Mostrar senha' : 'Ocultar senha'}</Text>
        </TouchableOpacity>

        <FormButton title="Entrar" onPress={handleLogin} loading={loadingAction} />

        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={styles.linkWrapper}>
          <Text style={styles.link}>Esqueci minha senha</Text>
        </TouchableOpacity>

        <View style={styles.footer}> 
          <Text style={styles.footerText}>Ainda não tem conta?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
            <Text style={styles.footerLink}>Cadastrar agora</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.blush, justifyContent: 'center', padding: SPACING.xl },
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
  logo: { fontSize: FONTS.xxl, color: COLORS.roseGold, fontWeight: FONTS.bold },
  title: { fontSize: FONTS.xl, fontWeight: FONTS.semiBold, color: COLORS.dark },
  subtitle: { color: COLORS.gray, fontSize: FONTS.sm, lineHeight: 22 },
  passwordToggle: { alignSelf: 'flex-end', marginTop: SPACING.xs, marginBottom: SPACING.sm },
  toggleText: { color: COLORS.roseGold, fontSize: FONTS.sm },
  linkWrapper: { alignItems: 'flex-end' },
  link: { color: COLORS.roseGold, textDecorationLine: 'underline', fontSize: FONTS.sm },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: SPACING.xs, marginTop: SPACING.lg },
  footerText: { color: COLORS.dark, fontSize: FONTS.sm },
  footerLink: { color: COLORS.roseGold, fontSize: FONTS.sm, fontWeight: FONTS.semiBold },
});
