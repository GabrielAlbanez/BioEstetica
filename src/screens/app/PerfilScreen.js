import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as z from 'zod';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { getScrollBottomPadding } from '../../constants/layout';
import FormInput from '../../components/inputs/FormInput';
import FormButton from '../../components/inputs/FormButton';
import AlertBox from '../../components/ui/AlertBox';
import useAppStore from '../../store/AppContext';
import { resolveAvatarUrl, isLocalImageUri } from '../../utils/avatar';

const profileSchema = z.object({
  name: z.string().min(3, 'Informe seu nome completo'),
  email: z.string().email('Informe um e-mail válido'),
});

export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const { user, signOut, updateProfile, loadingAction } = useAppStore();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [previewUri, setPreviewUri] = useState(null);
  const [previewMimeType, setPreviewMimeType] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [status, setStatus] = useState('');
  const [statusType, setStatusType] = useState('success');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
  }, [user?.name, user?.email]);

  const displayAvatarUri = resolveAvatarUrl(
    previewUri || user?.avatarUrl,
    previewUri ? undefined : user?.updatedAt
  );

  async function uploadAvatar(asset) {
    setUploadingAvatar(true);
    setStatus('');
    try {
      await updateProfile({
        name,
        email,
        avatarUri: asset.uri,
        avatarMimeType: asset.mimeType,
      });
      setPreviewUri(null);
      setPreviewMimeType(null);
      setStatusType('success');
      setStatus('Foto de perfil atualizada!');
    } catch (error) {
      setPreviewUri(null);
      setPreviewMimeType(null);
      setStatusType('error');
      setStatus(error.message || 'Não foi possível atualizar a foto.');
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handlePickAvatar() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setStatusType('error');
        setStatus('Precisamos de permissão para acessar sua galeria.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      setPreviewUri(asset.uri);
      setPreviewMimeType(asset.mimeType || 'image/jpeg');
      await uploadAvatar(asset);
    } catch (error) {
      setStatusType('error');
      setStatus('Erro ao acessar a galeria: ' + error.message);
    }
  }

  async function handleSave() {
    const result = profileSchema.safeParse({ name, email });
    if (!result.success) {
      const fieldErrors = result.error.formErrors.fieldErrors;
      setErrors({ name: fieldErrors.name?.[0], email: fieldErrors.email?.[0] });
      setStatusType('error');
      setStatus('Corrija os campos do perfil.');
      return;
    }

    setErrors({});
    setStatus('');
    try {
      const pendingAvatar = isLocalImageUri(previewUri) ? previewUri : null;
      await updateProfile({
        name,
        email,
        avatarUri: pendingAvatar,
        avatarMimeType: pendingAvatar ? previewMimeType : null,
      });
      setPreviewUri(null);
      setPreviewMimeType(null);
      setStatusType('success');
      setStatus('Perfil atualizado com sucesso!');
    } catch (error) {
      setStatusType('error');
      setStatus(error.message || 'Não foi possível atualizar o perfil.');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + SPACING.md,
            paddingBottom: getScrollBottomPadding(insets.bottom),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
      <View style={styles.card}>
        <Text style={styles.header}>Meu perfil</Text>
        <Text style={styles.subtitle}>Atualize seus dados e sua foto de perfil.</Text>

        <View style={styles.avatarWrapper}>
          {displayAvatarUri ? (
            <Image
              key={displayAvatarUri}
              source={{ uri: displayAvatarUri }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarPlaceholderText}>Foto</Text>
            </View>
          )}
          {uploadingAvatar && (
            <View style={styles.avatarOverlay}>
              <ActivityIndicator color={COLORS.white} />
            </View>
          )}
        </View>

        <TouchableOpacity
          onPress={handlePickAvatar}
          style={styles.photoButton}
          disabled={uploadingAvatar || loadingAction}
        >
          <Text style={styles.photoButtonText}>
            {uploadingAvatar ? 'Enviando foto...' : 'Alterar foto'}
          </Text>
        </TouchableOpacity>

        <AlertBox message={status} type={statusType} />

        <FormInput label="Nome" value={name} onChangeText={setName} error={errors.name} />
        <FormInput
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />

        <FormButton
          title="Salvar perfil"
          onPress={handleSave}
          loading={loadingAction && !uploadingAvatar}
        />

        <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
          <Text style={styles.logoutText}>Sair da conta</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.mint },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: SPACING.xl },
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
  header: { fontSize: FONTS.xl, fontWeight: FONTS.semiBold, color: COLORS.dark },
  subtitle: { color: COLORS.gray, fontSize: FONTS.sm, lineHeight: 22 },
  avatarWrapper: { alignSelf: 'center', marginVertical: SPACING.md },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarPlaceholderText: { color: COLORS.gray, fontSize: FONTS.sm },
  avatarOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoButton: {
    alignSelf: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.peach,
  },
  photoButtonText: { color: COLORS.dark, fontSize: FONTS.sm, fontWeight: FONTS.semiBold },
  logoutBtn: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderWidth: 1.5,
    borderColor: COLORS.roseGold,
    borderRadius: RADIUS.full,
    alignItems: 'center',
  },
  logoutText: { color: COLORS.roseGold, fontSize: FONTS.md, fontWeight: FONTS.medium },
});
