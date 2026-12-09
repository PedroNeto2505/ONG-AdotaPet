import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { petService } from '../services/api';
import PetCard from '../components/PetCard';
import { LoadingState, ErrorState, EmptyState } from '../components/FeedbackState';
import { COLORS, SHADOW } from '../styles/theme';

const normalizarTexto = (texto = '') =>
  texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export default function HomeScreen({ navigation }) {
  const [pets, setPets] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  const buscarPets = async (isRefresh = false) => {
    try {
      setErro('');
      if (isRefresh) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }

      const dados = await petService.listar();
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
      buscarPets();
    }, [])
  );

  const termoNormalizado = normalizarTexto(busca.trim());

  const petsFiltrados = pets.filter((pet) => {
    if (!termoNormalizado) return true;
    const conteudoPet = normalizarTexto(
      `${pet.nome} ${pet.especie} ${pet.porte} ${pet.idade}`
    );
    return conteudoPet.includes(termoNormalizado);
  });

  return (
    <View style={styles.container}>
      <View style={styles.headerAcoes}>
        <TouchableOpacity
          style={styles.btnAtualizar}
          activeOpacity={0.75}
          onPress={() => buscarPets()}
        >
          <Text style={styles.btnAtualizarTexto}>↻ Atualizar</Text>
        </TouchableOpacity>

        <View style={styles.grupoBotoes}>
          <TouchableOpacity
            style={styles.btnSecundario}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('ListaOngs')}
          >
            <Text style={styles.btnSecundarioTexto}>ONGs</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnPrimario}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('CadastroPet')}
          >
            <Text style={styles.btnPrimarioTexto}>+ Novo Pet</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.buscaContainer}>
        <Text style={styles.buscaIcone}>🔍</Text>
        <TextInput
          style={styles.buscaInput}
          placeholder="Pesquisar por nome, espécie ou porte..."
          placeholderTextColor={COLORS.textSecondary}
          value={busca}
          onChangeText={setBusca}
          autoCorrect={false}
          returnKeyType="search"
        />
        {busca.length > 0 && (
          <TouchableOpacity
            style={styles.btnLimpar}
            onPress={() => setBusca('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.btnLimparTexto}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {carregando ? (
        <LoadingState mensagem="Buscando pets..." />
      ) : erro ? (
        <ErrorState mensagem={erro} onRetry={() => buscarPets()} />
      ) : (
        <FlatList
          data={petsFiltrados}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={
            petsFiltrados.length === 0
              ? styles.listaVaziaContainer
              : styles.listaContainer
          }
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => buscarPets(true)}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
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
                busca.trim()
                  ? `Nenhum pet encontrado para "${busca.trim()}".`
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
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  headerAcoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  grupoBotoes: {
    flexDirection: 'row',
    gap: 8,
  },
  btnAtualizar: {
    backgroundColor: COLORS.surface,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btnAtualizarTexto: {
    color: COLORS.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  btnSecundario: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  btnSecundarioTexto: {
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 13,
  },
  btnPrimario: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    ...SHADOW,
  },
  btnPrimarioTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  buscaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    marginBottom: 16,
    height: 46,
    ...SHADOW,
  },
  buscaIcone: {
    fontSize: 15,
    marginRight: 8,
  },
  buscaInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 8,
  },
  btnLimpar: {
    backgroundColor: COLORS.primaryLight,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  btnLimparTexto: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: '700',
  },
  listaContainer: {
    paddingBottom: 36,
  },
  listaVaziaContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});