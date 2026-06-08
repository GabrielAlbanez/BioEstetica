// src/screens/app/HomeScreen.js
import React from 'react';
import {
  View, Text, ScrollView, Image,
  TouchableOpacity, StyleSheet, StatusBar, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useAppStore from '../../store/AppContext';
import ServiceCard from '../../components/ServiceCard';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { getScrollBottomPadding } from '../../constants/layout';
import { resolveAvatarUrl } from '../../utils/avatar';

const PORTFOLIO = [
  { id: 'p1', titulo: 'Volume Russo',     url: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=400&q=80' },
  { id: 'p2', titulo: 'Limpeza de Pele',  url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&q=80' },
  { id: 'p3', titulo: 'Nail Art',         url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&q=80' },
  { id: 'p4', titulo: 'Microagulhamento', url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&q=80' },
];

const CATEGORIAS = ['Todos', 'Lash', 'Bioestética', 'Nail'];

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { servicos, user, loadingData } = useAppStore();
  const scrollBottomPadding = getScrollBottomPadding(insets.bottom);
  const [categoriaAtiva, setCategoriaAtiva] = React.useState('Todos');

  const avatarUri = resolveAvatarUrl(user?.avatarUrl, user?.updatedAt);

  const servicosFiltrados =
    categoriaAtiva === 'Todos'
      ? servicos
      : servicos.filter((s) => s.categoria === categoriaAtiva);

  const handleAgendar = (servico) => navigation.navigate('Agendar', { servico });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + SPACING.md, paddingBottom: scrollBottomPadding },
        ]}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Olá, {user?.name?.split(' ')[0]} 🌸</Text>
            <Text style={styles.subtitle}>O que vamos fazer hoje?</Text>
          </View>
          {avatarUri ? (
            <Image
              key={avatarUri}
              source={{ uri: avatarUri }}
              style={styles.avatar}
            />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={{ fontSize: 24 }}>👤</Text>
            </View>
          )}
        </View>

        <Text style={styles.sectionTitle}>Resultados Recentes</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.portfolioRow}>
          {PORTFOLIO.map((item) => (
            <View key={item.id} style={styles.portfolioCard}>
              <Image source={{ uri: item.url }} style={styles.portfolioImg} />
              <Text style={styles.portfolioLabel}>{item.titulo}</Text>
            </View>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Nossos Serviços</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriaRow}>
          {CATEGORIAS.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoriaPill, categoriaAtiva === cat && styles.categoriaPillAtiva]}
              onPress={() => setCategoriaAtiva(cat)}
            >
              <Text style={[styles.categoriaTexto, categoriaAtiva === cat && styles.categoriaTextoAtivo]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {loadingData && servicos.length === 0 ? (
          <ActivityIndicator color={COLORS.roseGold} style={{ marginTop: SPACING.lg }} />
        ) : (
          servicosFiltrados.map((servico) => (
            <ServiceCard key={servico.id} servico={servico} onAgendar={handleAgendar} />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.blush },
  scroll: { paddingHorizontal: SPACING.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg },
  greeting: { fontSize: FONTS.xxl, fontWeight: FONTS.bold, color: COLORS.dark },
  subtitle: { fontSize: FONTS.sm, color: COLORS.darkGray, marginTop: 2 },
  avatar: { width: 48, height: 48, borderRadius: RADIUS.full, borderWidth: 2, borderColor: COLORS.roseGold },
  avatarFallback: { backgroundColor: COLORS.roseGold, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: FONTS.lg, fontWeight: FONTS.semiBold, color: COLORS.dark, marginBottom: SPACING.md },
  portfolioRow: { gap: SPACING.md, paddingBottom: SPACING.lg, paddingRight: SPACING.md },
  portfolioCard: { width: 140, borderRadius: RADIUS.md, overflow: 'hidden', backgroundColor: COLORS.white, ...SHADOWS.card },
  portfolioImg: { width: 140, height: 100 },
  portfolioLabel: { fontSize: FONTS.xs, fontWeight: FONTS.medium, color: COLORS.dark, padding: SPACING.sm, textAlign: 'center' },
  categoriaRow: { gap: SPACING.sm, paddingBottom: SPACING.md, paddingRight: SPACING.md },
  categoriaPill: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.full, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.lightGray },
  categoriaPillAtiva: { backgroundColor: COLORS.roseGold, borderColor: COLORS.roseGold },
  categoriaTexto: { fontSize: FONTS.sm, color: COLORS.darkGray, fontWeight: FONTS.medium },
  categoriaTextoAtivo: { color: COLORS.white, fontWeight: FONTS.semiBold },
});
