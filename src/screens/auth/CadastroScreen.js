import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, KeyboardAvoidingView, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as z from 'zod';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import FormInput from '../../components/inputs/FormInput';
import FormButton from '../../components/inputs/FormButton';
import AlertBox from '../../components/ui/AlertBox';
import useAppStore from '../../store/AppContext';

const cadastroSchema = z
  .object({
    name: z.string().min(3, 'Informe seu nome completo'),
    email: z.string().email('Informe um e-mail v�lido'),
    password: z.string().min(6, 'A senha precisa ter pelo menos 6 caracteres'),
    confirmPassword: z.string().min(6, 'Repita sua senha'),
  })
  .superRefine(({ password, confirmPassword }, ctx) => {
    if (password !== confirmPassword) {
      ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'As senhas n�o coincidem' });
    }
  });

export default function CadastroScreen({ navigation }) {
  const { signUp, loadingAction } = useAppStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarUri, setAvatarUri] = useState(null);
  const [avatarMimeType, setAvatarMimeType] = useState(null);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState('success');

  async function handleChoosePhoto() {
    console.log('🔍 handleChoosePhoto - Iniciando...');
    
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      console.log('📸 Permissão:', permission);
      
      if (!permission.granted) {
        console.log('❌ Permissão negada');
        setStatusType('error');
        setStatusMessage('Permissão para acessar a galeria é necessária.');
        return;
      }

      console.log('✅ Abrindo galeria...');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: true,
        aspect: [1, 1],
      });

      console.log('📷 Resultado completo:', JSON.stringify(result));

      if (!result.canceled && result.assets?.length > 0) {
        const asset = result.assets[0];
        console.log('✅ Imagem selecionada:', asset.uri);
        setAvatarUri(asset.uri);
        setAvatarMimeType(asset.mimeType || 'image/jpeg');
      } else {
        console.log('❌ Seleção cancelada');
      }
    } catch (error) {
      console.error('🔴 Erro ao pegar imagem:', error);
      setStatusType('error');
      setStatusMessage('Erro ao acessar a galeria: ' + error.message);
    }
  }

  async function handleSubmit() {
    const result = cadastroSchema.safeParse({ name, email, password, confirmPassword });
    if (!result.success) {
      const fieldErrors = result.error.formErrors.fieldErrors;
      setErrors({
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
        confirmPassword: fieldErrors.confirmPassword?.[0],
      });
      setStatusMessage('Corrija os campos antes de continuar.');
      setStatusType('error');
      return;
    }

    setErrors({});
    setStatusMessage('');
    try {
      await signUp({ name, email, password, avatarUri, avatarMimeType });
      // Navegação automática quando isAuthenticated muda
    } catch (error) {
      setStatusMessage(error.message || 'Ocorreu um erro ao criar a conta.');
      setStatusType('error');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Criar conta</Text>
        <Text style={styles.subtitle}>Preencha os dados para come�ar.</Text>

        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatarPreview} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarPlaceholderText}>Foto de perfil</Text>
          </View>
        )}

        <TouchableOpacity onPress={handleChoosePhoto} style={styles.photoButton}>
          <Text style={styles.photoButtonText}>Selecionar foto de perfil</Text>
        </TouchableOpacity>

        <AlertBox message={statusMessage} type={statusType} />

        <FormInput label="Nome completo" value={name} onChangeText={setName} error={errors.name} />
        <FormInput label="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" error={errors.email} />
        <FormInput label="Senha" value={password} onChangeText={setPassword} secureTextEntry error={errors.password} />
        <FormInput label="Confirmar senha" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry error={errors.confirmPassword} />

        <FormButton title="Criar conta" onPress={handleSubmit} loading={loadingAction} />

        <TouchableOpacity style={styles.linkWrapper} onPress={() => navigation.goBack()}>
          <Text style={styles.link}>Voltar ao login</Text>
        </TouchableOpacity>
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
  title: { fontSize: FONTS.xl, fontWeight: FONTS.semiBold, color: COLORS.dark },
  subtitle: { color: COLORS.gray, fontSize: FONTS.sm, lineHeight: 22 },
  avatarPreview: { width: 90, height: 90, borderRadius: 45, alignSelf: 'center', marginVertical: SPACING.md },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.lightGray,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  avatarPlaceholderText: { color: COLORS.gray, fontSize: FONTS.xs, textAlign: 'center' },
  photoButton: { alignSelf: 'center', paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg, borderRadius: RADIUS.full, backgroundColor: COLORS.peach },
  photoButtonText: { color: COLORS.dark, fontSize: FONTS.sm, fontWeight: FONTS.semiBold },
  linkWrapper: { alignSelf: 'center', marginTop: SPACING.sm },
  link: { color: COLORS.roseGold, textDecorationLine: 'underline', fontSize: FONTS.sm },
});
