// src/screens/app/DashboardProfissionalScreen.js
import React, { useMemo, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useAppStore from '../../store/AppContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { getScrollBottomPadding } from '../../constants/layout';

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

function formatarDataHoje() {
  const d = new Date();
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

function isHoje(dataStr) {
  const hoje = new Date().toISOString().split('T')[0];
  return dataStr === hoje;
}

const STATUS_COR = {
  Confirmado: { bg: '#E8F7EE', text: '#4CAF7D' },
  Cancelado:  { bg: '#FDE8E8', text: '#E07070' },
  Pendente:   { bg: '#FFF4E0', text: '#F0A030' },
};

export default function DashboardProfissionalScreen() {
  const insets = useSafeAreaInsets();
  const { agendamentos, cancelarAgendamento, recarregarAgendamentos } = useAppStore();

  useFocusEffect(
    useCallback(() => {
      recarregarAgendamentos().catch(() => null);
    }, [recarregarAgendamentos])
  );

  const { agendamentosHoje, agendamentosFuturos } = useMemo(() => {
    const hoje = [], futuros = [];
    const sorted = [...agendamentos].sort((a, b) => {
      if (a.data !== b.data) return a.data.localeCompare(b.data);
      return a.horario.localeCompare(b.horario);
    });
    sorted.forEach((ag) => (isHoje(ag.data) ? hoje : futuros).push(ag));
    return { agendamentosHoje: hoje, agendamentosFuturos: futuros };
  }, [agendamentos]);

  const handleCancelar = (ag) => {
    Alert.alert(
      'Cancelar Horário',
      `Deseja cancelar ${ag.servicoNome} de ${ag.clienteNome} às ${ag.horario}?`,
      [
        { text: 'Manter', style: 'cancel' },
        {
          text: 'Cancelar Horário',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelarAgendamento(ag.id);
            } catch (error) {
              Alert.alert('Erro', error.message || 'Não foi possível cancelar o agendamento.');
            }
          },
        },
      ]
    );
  };

  const renderCard = (ag) => {
    const cor = STATUS_COR[ag.status] ?? STATUS_COR.Confirmado;
    return (
      <View key={ag.id} style={styles.agCard}>
        <View style={styles.agLeft}>
          <Text style={styles.agEmoji}>{ag.servicoEmoji}</Text>
          <View style={styles.agHorarioBox}>
            <Text style={styles.agHorario}>{ag.horario}</Text>
            <Text style={styles.agData}>{ag.dataFormatada}</Text>
          </View>
        </View>
        <View style={styles.agMiddle}>
          <Text style={styles.agNome} numberOfLines={1}>{ag.servicoNome}</Text>
          <Text style={styles.agCliente}>👤 {ag.clienteNome}</Text>
          <Text style={styles.agPreco}>R$ {ag.preco},00</Text>
        </View>
        <View style={styles.agRight}>
          <View style={[styles.statusBadge, { backgroundColor: cor.bg }]}>
            <Text style={[styles.statusTexto, { color: cor.text }]}>{ag.status}</Text>
          </View>
          <TouchableOpacity style={styles.cancelarBtn} onPress={() => handleCancelar(ag)}>
            <Text style={styles.cancelarTexto}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const total = agendamentos.length;
  const faturamento = agendamentos.reduce((acc, a) => acc + (a.preco ?? 0), 0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + SPACING.md, paddingBottom: getScrollBottomPadding(insets.bottom) },
        ]}
      >
        {/* Header */}
        <Text style={styles.titulo}>Painel Profissional 📊</Text>
        <Text style={styles.dataHoje}>{formatarDataHoje()}</Text>

        {/* Métricas */}
        <View style={styles.metricasRow}>
          <View style={[styles.metricaCard, { backgroundColor: COLORS.roseGold }]}>
            <Text style={styles.metricaValor}>{total}</Text>
            <Text style={styles.metricaLabel}>Total Agend.</Text>
          </View>
          <View style={[styles.metricaCard, { backgroundColor: '#9B7EC8' }]}>
            <Text style={styles.metricaValor}>{agendamentosHoje.length}</Text>
            <Text style={styles.metricaLabel}>Hoje</Text>
          </View>
          <View style={[styles.metricaCard, { backgroundColor: '#7DC9A0' }]}>
            <Text style={styles.metricaValor}>R${faturamento}</Text>
            <Text style={styles.metricaLabel}>Faturamento</Text>
          </View>
        </View>

        {/* Agendamentos de hoje */}
        <Text style={styles.sectionTitle}>📅 Agenda de Hoje</Text>
        {agendamentosHoje.length === 0 ? (
          <View style={styles.vazio}>
            <Text style={styles.vazioEmoji}>☀️</Text>
            <Text style={styles.vazioTexto}>Nenhum agendamento para hoje</Text>
          </View>
        ) : (
          agendamentosHoje.map(renderCard)
        )}

        {/* Próximos */}
        {agendamentosFuturos.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>🗓 Próximos Agendamentos</Text>
            {agendamentosFuturos.map(renderCard)}
          </>
        )}

        {/* Estado vazio geral */}
        {agendamentos.length === 0 && (
          <View style={styles.vazio}>
            <Text style={styles.vazioEmoji}>💅</Text>
            <Text style={styles.vazioTexto}>Nenhum agendamento ainda.</Text>
            <Text style={styles.vazioSub}>Quando clientes agendarem, aparecerão aqui.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.blush },
  scroll: { paddingHorizontal: SPACING.md },
  titulo: { fontSize: FONTS.xxl, fontWeight: FONTS.bold, color: COLORS.dark },
  dataHoje: { fontSize: FONTS.sm, color: COLORS.gray, marginBottom: SPACING.lg },

  metricasRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  metricaCard: {
    flex: 1, borderRadius: RADIUS.lg, padding: SPACING.md,
    alignItems: 'center', ...SHADOWS.soft,
  },
  metricaValor: { fontSize: FONTS.xl, fontWeight: FONTS.bold, color: COLORS.white },
  metricaLabel: { fontSize: FONTS.xs, color: 'rgba(255,255,255,0.85)', marginTop: 2 },

  sectionTitle: { fontSize: FONTS.lg, fontWeight: FONTS.semiBold, color: COLORS.dark, marginBottom: SPACING.md },

  agCard: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg, padding: SPACING.md,
    marginBottom: SPACING.sm, alignItems: 'center', gap: SPACING.sm, ...SHADOWS.card,
  },
  agLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  agEmoji: { fontSize: 28 },
  agHorarioBox: { alignItems: 'center' },
  agHorario: { fontSize: FONTS.md, fontWeight: FONTS.bold, color: COLORS.roseGold },
  agData: { fontSize: FONTS.xs, color: COLORS.gray },
  agMiddle: { flex: 1 },
  agNome: { fontSize: FONTS.sm, fontWeight: FONTS.semiBold, color: COLORS.dark },
  agCliente: { fontSize: FONTS.xs, color: COLORS.gray, marginTop: 2 },
  agPreco: { fontSize: FONTS.sm, color: COLORS.roseGold, fontWeight: FONTS.semiBold, marginTop: 2 },
  agRight: { alignItems: 'center', gap: SPACING.sm },
  statusBadge: { paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.full },
  statusTexto: { fontSize: FONTS.xs, fontWeight: FONTS.semiBold },
  cancelarBtn: {
    width: 28, height: 28, borderRadius: RADIUS.full,
    backgroundColor: '#FDE8E8', alignItems: 'center', justifyContent: 'center',
  },
  cancelarTexto: { color: COLORS.error, fontSize: FONTS.xs, fontWeight: FONTS.bold },

  vazio: { alignItems: 'center', paddingVertical: SPACING.xl, gap: SPACING.sm },
  vazioEmoji: { fontSize: 48 },
  vazioTexto: { fontSize: FONTS.md, color: COLORS.darkGray, fontWeight: FONTS.medium },
  vazioSub: { fontSize: FONTS.sm, color: COLORS.gray, textAlign: 'center' },
});