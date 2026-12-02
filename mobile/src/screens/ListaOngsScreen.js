import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ongService } from '../services/api';
import { LoadingState, ErrorState, EmptyState } from '../components/FeedbackState';
import { mensagemDeErro } from '../utils/erroApi';

export default function ListaOngsScreen({ navigation }) {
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

  // Recarrega sempre que a tela volta ao foco (ex.: depois de cadastrar ou editar uma ONG).
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  if (carregando && !atualizando) return <LoadingState mensagem="Carregando ONGs..." />;
  if (erro) return <ErrorState mensagem={erro} onRetry={() => carregar()} />;

  return (
    <View style={estilos.container}>
      <FlatList
        data={ongs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={ongs.length === 0 ? estilos.vazio : estilos.lista}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={() => carregar(true)} />}
        ListEmptyComponent={
          <EmptyState mensagem="Nenhuma ONG cadastrada ainda. Toque em “Nova ONG” para começar." />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={estilos.card}
            onPress={() => navigation.navigate('FormOng', { ong: item })}
          >
            <Text style={estilos.nome}>{item.nome}</Text>
            <Text style={estilos.info}>{item.email}</Text>
            <Text style={estilos.info}>{item.telefone}</Text>
            <Text style={estilos.info}>{item.cidade} - {item.estado}</Text>
            <Text style={estilos.editar}>Toque para editar</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={estilos.botao} onPress={() => navigation.navigate('FormOng')}>
        <Text style={estilos.botaoTexto}>Nova ONG</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  lista: { padding: 16, paddingBottom: 90 },
  vazio: { flexGrow: 1, justifyContent: 'center' },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  nome: { fontSize: 18, fontWeight: '700', marginBottom: 6, color: '#222' },
  info: { fontSize: 14, color: '#555', marginBottom: 2 },
  editar: { marginTop: 8, fontSize: 12, color: '#4F46E5' },
  botao: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    backgroundColor: '#4F46E5',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  botaoTexto: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
