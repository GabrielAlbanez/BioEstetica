// src/screens/app/AgendamentoScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, Alert, StatusBar, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useAppStore from '../../store/AppContext';
import * as appointmentService from '../../services/appointmentService';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { getScrollBottomPaddingWithFooter, getTabBarOffset } from '../../constants/layout';

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function gerarProximosDias(n = 14) {
  const dias = [];
  const hoje = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(hoje);
    d.setDate(hoje.getDate() + i);
    dias.push({
      key: d.toISOString().split('T')[0],
      diaSemana: DIAS_SEMANA[d.getDay()],
      dia: d.getDate(),
      mes: MESES[d.getMonth()],
    });
  }
  return dias;
}

const HORARIOS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

export default function AgendamentoScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { servicos, loadingData, adicionarAgendamento } = useAppStore();
  const [confirmando, setConfirmando] = useState(false);
  const [servicoSelecionado, setServicoSelecionado] = useState(route.params?.servico ?? null);
  const [horariosOcupados, setHorariosOcupados] = useState([]);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);

  const dias = gerarProximosDias(14);
  const [diaSelecionado, setDiaSelecionado] = useState(dias[0]);
  const [horarioSelecionado, setHorarioSelecionado] = useState(null);

  useEffect(() => {
    if (route.params?.servico) {
      setServicoSelecionado(route.params.servico);
    }
  }, [route.params?.servico]);

  const carregarDisponibilidade = useCallback(async (date) => {
    if (!date) return;
    setCarregandoHorarios(true);
    try {
      const takenTimes = await appointmentService.getAvailability(date);
      setHorariosOcupados(takenTimes);
    } catch {
      setHorariosOcupados([]);
    } finally {
      setCarregandoHorarios(false);
    }
  }, []);

  useEffect(() => {
    carregarDisponibilidade(diaSelecionado?.key);
  }, [diaSelecionado?.key, carregarDisponibilidade]);

  const handleConfirmar = async () => {
    if (!servicoSelecionado) {
      Alert.alert('Atenção', 'Selecione um serviço para continuar.');
      return;
    }

    if (!horarioSelecionado) {
      Alert.alert('Atenção', 'Selecione um horário para continuar.');
      return;
    }

    setConfirmando(true);
    try {
      await adicionarAgendamento({
        servicoId: servicoSelecionado.id,
        data: diaSelecionado.key,
        horario: horarioSelecionado,
      });

      Alert.alert(
        'Agendamento confirmado!',
        `${servicoSelecionado.emoji} ${servicoSelecionado.nome}\n${diaSelecionado.dia} ${diaSelecionado.mes} às ${horarioSelecionado}`,
        [{ text: 'Ótimo!', onPress: () => navigation.navigate('Home') }]
      );
    } catch (error) {
      Alert.alert('Erro', error.message || 'Não foi possível confirmar o agendamento.');
      carregarDisponibilidade(diaSelecionado.key);
    } finally {
      setConfirmando(false);
    }
  };

  if (loadingData && servicos.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.roseGold} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + SPACING.md, paddingBottom: getScrollBottomPaddingWithFooter(insets.bottom) },
        ]}
      >
        {navigation.canGoBack() && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Voltar</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.titulo}>Agendar Serviço</Text>

        {!servicoSelecionado ? (
          <>
            <Text style={styles.sectionTitle}>Escolha o Serviço</Text>
            {servicos.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.servicoCard}
                onPress={() => setServicoSelecionado(item)}
              >
                <Text style={styles.servicoEmoji}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.servicoNome}>{item.nome}</Text>
                  <Text style={styles.servicoDetalhe}>⏱ {item.duracao} · R$ {item.preco},00</Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <>
            <View style={styles.servicoCard}>
              <Text style={styles.servicoEmoji}>{servicoSelecionado.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.servicoNome}>{servicoSelecionado.nome}</Text>
                <Text style={styles.servicoDetalhe}>
                  ⏱ {servicoSelecionado.duracao} · R$ {servicoSelecionado.preco},00
                </Text>
              </View>
              {!route.params?.servico && (
                <TouchableOpacity onPress={() => setServicoSelecionado(null)}>
                  <Text style={styles.trocarTexto}>Trocar</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.sectionTitle}>Escolha a Data</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.diasRow}>
              {dias.map((item) => {
                const selecionado = item.key === diaSelecionado?.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={[styles.diaCard, selecionado && styles.diaCardAtivo]}
                    onPress={() => {
                      setDiaSelecionado(item);
                      setHorarioSelecionado(null);
                    }}
                  >
                    <Text style={[styles.diaSemana, selecionado && styles.textoAtivo]}>{item.diaSemana}</Text>
                    <Text style={[styles.diaNumero, selecionado && styles.textoAtivo]}>{item.dia}</Text>
                    <Text style={[styles.diaMes, selecionado && styles.textoAtivo]}>{item.mes}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.sectionTitle}>Horários Disponíveis</Text>
            {carregandoHorarios ? (
              <ActivityIndicator color={COLORS.roseGold} style={{ marginBottom: SPACING.lg }} />
            ) : (
              <View style={styles.horariosGrid}>
                {HORARIOS.map((h) => {
                  const ocupado = horariosOcupados.includes(h);
                  const ativo = h === horarioSelecionado;
                  return (
                    <TouchableOpacity
                      key={h}
                      style={[
                        styles.horarioPill,
                        ativo && styles.horarioPillAtivo,
                        ocupado && styles.horarioPillOcupado,
                      ]}
                      onPress={() => !ocupado && setHorarioSelecionado(h)}
                      disabled={ocupado}
                    >
                      <Text
                        style={[
                          styles.horarioTexto,
                          ativo && styles.horarioTextoAtivo,
                          ocupado && styles.horarioTextoOcupado,
                        ]}
                      >
                        {h}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {horarioSelecionado && (
              <View style={styles.resumo}>
                <Text style={styles.resumoTitulo}>Resumo do Agendamento</Text>
                <Text style={styles.resumoItem}>📋 {servicoSelecionado.nome}</Text>
                <Text style={styles.resumoItem}>
                  📅 {diaSelecionado.dia} de {diaSelecionado.mes} ({diaSelecionado.diaSemana})
                </Text>
                <Text style={styles.resumoItem}>🕐 {horarioSelecionado}</Text>
                <Text style={styles.resumoItem}>💰 R$ {servicoSelecionado.preco},00</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {servicoSelecionado && (
        <View style={[styles.footerFixo, { bottom: getTabBarOffset(SPACING.sm) }]}>
          <TouchableOpacity
            style={[
              styles.botaoConfirmar,
              (!horarioSelecionado || confirmando) && styles.botaoDesabilitado,
            ]}
            onPress={handleConfirmar}
            disabled={!horarioSelecionado || confirmando}
          >
            {confirmando ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.botaoTexto}>
                {horarioSelecionado ? `Confirmar para ${horarioSelecionado}` : 'Selecione um horário'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.blush },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.blush },
  scroll: { paddingHorizontal: SPACING.md },
  backBtn: { marginBottom: SPACING.sm },
  backText: { color: COLORS.roseGold, fontSize: FONTS.md },
  titulo: { fontSize: FONTS.xxl, fontWeight: FONTS.bold, color: COLORS.dark, marginBottom: SPACING.lg },
  servicoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  servicoEmoji: { fontSize: 36 },
  servicoNome: { fontSize: FONTS.md, fontWeight: FONTS.semiBold, color: COLORS.dark },
  servicoDetalhe: { fontSize: FONTS.sm, color: COLORS.gray, marginTop: 4 },
  trocarTexto: { color: COLORS.roseGold, fontSize: FONTS.sm, fontWeight: FONTS.semiBold },
  sectionTitle: { fontSize: FONTS.lg, fontWeight: FONTS.semiBold, color: COLORS.dark, marginBottom: SPACING.md },
  diasRow: { gap: SPACING.sm, paddingBottom: SPACING.lg, paddingRight: SPACING.md },
  diaCard: {
    width: 64,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: 'transparent',
    ...SHADOWS.card,
  },
  diaCardAtivo: { backgroundColor: COLORS.roseGold, borderColor: COLORS.roseGoldDark },
  diaSemana: { fontSize: FONTS.xs, color: COLORS.gray, fontWeight: FONTS.medium },
  diaNumero: { fontSize: FONTS.xl, fontWeight: FONTS.bold, color: COLORS.dark, marginVertical: 2 },
  diaMes: { fontSize: FONTS.xs, color: COLORS.gray },
  textoAtivo: { color: COLORS.white },
  horariosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  horarioPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.lightGray,
    ...SHADOWS.card,
  },
  horarioPillAtivo: { backgroundColor: COLORS.roseGold, borderColor: COLORS.roseGoldDark },
  horarioPillOcupado: { backgroundColor: COLORS.lightGray, borderColor: COLORS.lightGray, opacity: 0.6 },
  horarioTexto: { fontSize: FONTS.sm, color: COLORS.darkGray, fontWeight: FONTS.medium },
  horarioTextoAtivo: { color: COLORS.white, fontWeight: FONTS.semiBold },
  horarioTextoOcupado: { color: COLORS.gray, textDecorationLine: 'line-through' },
  resumo: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
    ...SHADOWS.soft,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.roseGold,
  },
  resumoTitulo: { fontSize: FONTS.md, fontWeight: FONTS.semiBold, color: COLORS.dark, marginBottom: 4 },
  resumoItem: { fontSize: FONTS.sm, color: COLORS.darkGray },
  footerFixo: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  botaoConfirmar: {
    backgroundColor: COLORS.roseGold,
    borderRadius: RADIUS.full,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.soft,
  },
  botaoDesabilitado: { backgroundColor: COLORS.gray },
  botaoTexto: { color: COLORS.white, fontSize: FONTS.md, fontWeight: FONTS.bold },
});
