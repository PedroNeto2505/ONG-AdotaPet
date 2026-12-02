import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { petService } from '../services/api';
import PetCard from '../components/PetCard';
import { LoadingState, ErrorState, EmptyState } from '../components/FeedbackState';

const FILTROS_ESPECIE = [
  { label: 'Todos', valor: '' },
  { label: 'Cachorros', valor: 'cachorro' },
  { label: 'Gatos', valor: 'gato' },
];

export default function HomeScreen({ navigation }) {
  const [pets, setPets] = useState([]);
  const [especieSelecionada, setEspecieSelecionada] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  const buscarPets = async (especie = especieSelecionada, isRefresh = false) => {
    try {
      setErro('');
      if (isRefresh) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }

      const dados = await petService.listar(especie);
      setPets(dados);
    } catch (error) {
      setErro('Não foi possível conectar à API. Verifique se o servidor está ativo.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      buscarPets(especieSelecionada);
    }, [especieSelecionada])
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerAcoes}>
        <TouchableOpacity
          style={styles.btnAtualizar}
          onPress={() => buscarPets(especieSelecionada)}
        >
          <Text style={styles.btnAtualizarTexto}>↻ Atualizar</Text>
        </TouchableOpacity>

        <View style={styles.grupoBotoes}>
          <TouchableOpacity
            style={styles.btnSecundario}
            onPress={() => navigation.navigate('GestaoOngs')}
          >
            <Text style={styles.btnSecundarioTexto}>ONGs</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnPrimario}
            onPress={() => navigation.navigate('CadastroPet')}
          >
            <Text style={styles.btnPrimarioTexto}>+ Novo Pet</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.filtrosContainer}>
        {FILTROS_ESPECIE.map((item) => {
          const ativo = especieSelecionada === item.valor;
          return (
            <TouchableOpacity
              key={item.label}
              style={[styles.chip, ativo && styles.chipAtivo]}
              onPress={() => setEspecieSelecionada(item.valor)}
            >
              <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {carregando ? (
        <LoadingState mensagem="Buscando pets..." />
      ) : erro ? (
        <ErrorState mensagem={erro} onRetry={() => buscarPets(especieSelecionada)} />
      ) : (
        <FlatList
          data={pets}
          keyExtractor={(item) => item.id}
          contentContainerStyle={pets.length === 0 ? styles.listaVaziaContainer : styles.listaContainer}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => buscarPets(especieSelecionada, true)}
            />
          }
          renderItem={({ item }) => (
            <PetCard
              pet={item}
              onPress={(pet) => navigation.navigate('DetalhesPet', { petId: pet.id })}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              mensagem={
                especieSelecionada
                  ? `Nenhum pet da espécie "${especieSelecionada}" encontrado.`
                  : 'Nenhum registro encontrado.'
              }
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 16, paddingTop: 12 },
  headerAcoes: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  grupoBotoes: { flexDirection: 'row', gap: 8 },
  btnAtualizar: { backgroundColor: '#E5E7EB', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  btnAtualizarTexto: { color: '#1F2937', fontWeight: '600', fontSize: 13 },
  btnSecundario: { backgroundColor: '#374151', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  btnSecundarioTexto: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  btnPrimario: { backgroundColor: '#16A34A', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  btnPrimarioTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  filtrosContainer: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  chip: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D1D5DB' },
  chipAtivo: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  chipTexto: { color: '#374151', fontWeight: '600', fontSize: 13 },
  chipTextoAtivo: { color: '#FFFFFF' },
  listaContainer: { paddingBottom: 24 },
  listaVaziaContainer: { flexGrow: 1, justifyContent: 'center' },
});
