import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function PetCard({ pet, onPress }) {
  const isDisponivel = pet.status
    ?.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') === 'disponivel';

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => onPress(pet)}>
      <View style={styles.topo}>
        <Text style={styles.nome}>{pet.nome}</Text>
        <View style={[styles.badge, isDisponivel ? styles.badgeDisponivel : styles.badgeAdotado]}>
          <Text style={[styles.badgeTexto, isDisponivel ? styles.textoDisponivel : styles.textoAdotado]}>
            {isDisponivel ? 'Disponível' : 'Adotado'}
          </Text>
        </View>
      </View>

      <Text style={styles.detalhes}>
        {pet.especie} • Porte {pet.porte} • {pet.idade}
      </Text>

      <Text style={styles.verMais}>Toque para ver detalhes e ONG →</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    elevation: 2,
  },
  topo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  nome: { fontSize: 18, fontWeight: '700', color: '#111827' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeDisponivel: { backgroundColor: '#DCFCE7' },
  badgeAdotado: { backgroundColor: '#FEE2E2' },
  badgeTexto: { fontSize: 12, fontWeight: '700' },
  textoDisponivel: { color: '#166534' },
  textoAdotado: { color: '#991B1B' },
  detalhes: { fontSize: 14, color: '#4B5563', marginBottom: 8 },
  verMais: { fontSize: 13, fontWeight: '600', color: '#2563EB' },
});