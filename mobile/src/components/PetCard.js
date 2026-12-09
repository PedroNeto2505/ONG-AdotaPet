import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SHADOW } from '../styles/theme';

export default function PetCard({ pet, onPress }) {
  const isDisponivel =
    pet.status
      ?.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') === 'disponivel';

  const especieLower = pet.especie?.toLowerCase() || '';
  const isGato = especieLower.includes('gato');
  const iconeEspecie = isGato ? '🐱' : especieLower.includes('cachorro') ? '🐶' : '🐾';

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.82}
      onPress={() => onPress(pet)}
    >
      <View style={styles.conteudoPrincipal}>
        <View style={[styles.avatar, isGato ? styles.avatarLaranja : styles.avatarAzul]}>
          <Text style={styles.avatarIcone}>{iconeEspecie}</Text>
        </View>

        <View style={styles.info}>
          <View style={styles.topo}>
            <Text style={styles.nome} numberOfLines={1}>
              {pet.nome}
            </Text>
            <View
              style={[
                styles.badge,
                isDisponivel ? styles.badgeDisponivel : styles.badgeAdotado,
              ]}
            >
              <Text
                style={[
                  styles.badgeTexto,
                  isDisponivel ? styles.textoDisponivel : styles.textoAdotado,
                ]}
              >
                {isDisponivel ? 'Disponível' : 'Adotado'}
              </Text>
            </View>
          </View>

          <Text style={styles.detalhes}>
            {pet.especie} • Porte {pet.porte} • {pet.idade}
          </Text>
        </View>
      </View>

      <View style={styles.rodape}>
        <Text style={styles.verMais}>Ver detalhes e ONG</Text>
        <Text style={styles.seta}>→</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  conteudoPrincipal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarAzul: {
    backgroundColor: COLORS.primaryLight,
  },
  avatarLaranja: {
    backgroundColor: COLORS.secondaryLight,
  },
  avatarIcone: {
    fontSize: 24,
  },
  info: {
    flex: 1,
  },
  topo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  nome: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    flexShrink: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeDisponivel: {
    backgroundColor: COLORS.successBg,
  },
  badgeAdotado: {
    backgroundColor: COLORS.secondaryLight,
  },
  badgeTexto: {
    fontSize: 11,
    fontWeight: '700',
  },
  textoDisponivel: {
    color: COLORS.successText,
  },
  textoAdotado: {
    color: COLORS.secondaryDark,
  },
  detalhes: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  rodape: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.background,
  },
  verMais: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  seta: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
});