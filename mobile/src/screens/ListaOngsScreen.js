import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ongService } from '../services/api';
import { LoadingState, ErrorState, EmptyState } from '../components/FeedbackState';
import { mensagemDeErro } from '../utils/erroApi';
import { COLORS, SHADOW } from '../styles/theme';

export default function ListaOngsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [ongs, setOngs] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async (puxando = false) => {
    if (puxando) setAtualizando(true);
    else setCarregando(true);
    setErro(null);
    try {
      setOngs(await ongService.listar());
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  if (carregando && !atualizando) return <LoadingState mensagem="Carregando ONGs..." />;
  if (erro) return <ErrorState mensagem={erro} onRetry={() => carregar()} />;

  const espacoInferior = Math.max(insets.bottom, 16);

  return (
    <View style={estilos.container}>
      <FlatList
        data={ongs}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          ongs.length === 0
            ? [estilos.vazio, { paddingBottom: espacoInferior + 80 }]
            : [estilos.lista, { paddingBottom: espacoInferior + 84 }]
        }
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => carregar(true)}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState mensagem='Nenhuma ONG cadastrada ainda. Toque em "+ Nova ONG" para começar.' />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={estilos.card}
            activeOpacity={0.82}
            onPress={() => navigation.navigate('FormOng', { ong: item })}
          >
            <View style={estilos.topo}>
              <View style={estilos.avatar}>
                <Text style={estilos.avatarIcone}>🏠</Text>
              </View>

              <View style={estilos.tituloContainer}>
                <Text style={estilos.nome} numberOfLines={1}>
                  {item.nome}
                </Text>
                <Text style={estilos.local}>
                  📍 {item.cidade} - {item.estado}
                </Text>
              </View>

              {item.estado ? (
                <View style={estilos.badgeUf}>
                  <Text style={estilos.badgeUfTexto}>{item.estado.toUpperCase()}</Text>
                </View>
              ) : null}
            </View>

            <View style={estilos.contatos}>
              <Text style={estilos.info} numberOfLines={1}>
                ✉️  {item.email}
              </Text>
              <Text style={estilos.info}>
                📞  {item.telefone}
              </Text>
            </View>

            <View style={estilos.rodape}>
              <Text style={estilos.editar}>Toque para editar ONG</Text>
              <Text style={estilos.seta}>→</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={[estilos.botao, { bottom: espacoInferior + 12 }]}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('FormOng')}
      >
        <Text style={estilos.botaoTexto}>+ Nova ONG</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  lista: {
    padding: 16,
  },
  vazio: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarIcone: {
    fontSize: 22,
  },
  tituloContainer: {
    flex: 1,
  },
  nome: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  local: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  badgeUf: {
    backgroundColor: COLORS.secondaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeUfTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondaryDark,
  },
  contatos: {
    backgroundColor: COLORS.background,
    borderRadius: 10,
    padding: 10,
    gap: 4,
  },
  info: {
    fontSize: 13,
    color: COLORS.text,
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
  editar: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  seta: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  botao: {
    position: 'absolute',
    left: 16,
    right: 16,
    backgroundColor: COLORS.secondary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    ...SHADOW,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});