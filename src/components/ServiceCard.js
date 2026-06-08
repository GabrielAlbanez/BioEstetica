// src/components/ServiceCard.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

export default function ServiceCard({ servico, onAgendar }) {
  const categoriaCor = {
    Lash: '#D4A0A7',
    Bioestética: '#C4B0D8',
    Nail: '#F0C8C8',
  };

  const badgeColor = categoriaCor[servico.categoria] ?? COLORS.roseGoldLight;

  return (
    <View style={styles.card}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.emoji}>{servico.emoji}</Text>
        <View style={[styles.badge, { backgroundColor: badgeColor }]}>
          <Text style={styles.badgeText}>{servico.categoria}</Text>
        </View>
      </View>

      {/* Conteúdo */}
      <Text style={styles.nome}>{servico.nome}</Text>
      <Text style={styles.descricao}>{servico.descricao}</Text>

      {/* Rodapé */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.preco}>R$ {servico.preco},00</Text>
          <Text style={styles.duracao}>⏱ {servico.duracao}</Text>
        </View>
        <TouchableOpacity style={styles.botao} onPress={() => onAgendar(servico)}>
          <Text style={styles.botaoTexto}>Agendar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  emoji: {
    fontSize: 28,
  },
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  badgeText: {
    fontSize: FONTS.xs,
    fontWeight: FONTS.semiBold,
    color: COLORS.dark,
  },
  nome: {
    fontSize: FONTS.md,
    fontWeight: FONTS.semiBold,
    color: COLORS.dark,
    marginBottom: 4,
  },
  descricao: {
    fontSize: FONTS.sm,
    color: COLORS.darkGray,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  preco: {
    fontSize: FONTS.lg,
    fontWeight: FONTS.bold,
    color: COLORS.roseGold,
  },
  duracao: {
    fontSize: FONTS.xs,
    color: COLORS.gray,
    marginTop: 2,
  },
  botao: {
    backgroundColor: COLORS.roseGold,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    ...SHADOWS.soft,
  },
  botaoTexto: {
    color: COLORS.white,
    fontSize: FONTS.sm,
    fontWeight: FONTS.semiBold,
  },
});