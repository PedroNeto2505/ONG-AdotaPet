import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { petService, ongService } from '../services/api';
import { LoadingState, ErrorState } from '../components/FeedbackState';

export default function DetalhesPetScreen({ route, navigation }) {
  const { petId } = route.params || {};

  const [pet, setPet] = useState(null);
  const [ong, setOng] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [processando, setProcessando] = useState(false);

  const [modalVisivel, setModalVisivel] = useState(false);
  const [nome, setNome] = useState('');
  const [especie, setEspecie] = useState('');
  const [raca, setRaca] = useState('');
  const [idade, setIdade] = useState('');
  const [porte, setPorte] = useState('');
  const [descricao, setDescricao] = useState('');
  const [status, setStatus] = useState('disponivel');

  const carregarDetalhes = useCallback(async () => {
    if (!petId) {
      setErro('ID do pet não informado.');
      setCarregando(false);
      return;
    }

    try {
      setErro('');
      setCarregando(true);

      const dadosPet = await petService.buscarPorId(petId);
      setPet(dadosPet);

      if (dadosPet.ong) {
        setOng(dadosPet.ong);
      } else if (dadosPet.ongId) {
        try {
          const dadosOng = await ongService.buscarPorId(dadosPet.ongId);
          setOng(dadosOng);
        } catch {
          setOng(null);
        }
      }
    } catch (error) {
      setErro('Não foi possível carregar os detalhes do pet. Verifique a conexão com a API.');
    } finally {
      setCarregando(false);
    }
  }, [petId]);

  useEffect(() => {
    carregarDetalhes();
  }, [carregarDetalhes]);

  const abrirModalEdicao = () => {
    if (!pet) return;
    setNome(pet.nome || '');
    setEspecie(pet.especie || '');
    setRaca(pet.raca || '');
    setIdade(pet.idade ? String(pet.idade) : '');
    setPorte(pet.porte || '');
    setDescricao(pet.descricao || '');
    setStatus(pet.status || 'disponivel');
    setModalVisivel(true);
  };

  const handleSalvarEdicao = async () => {
    if (!nome.trim() || !especie.trim() || !porte.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha pelo menos o nome, a espécie e o porte do pet.');
      return;
    }

    try {
      setProcessando(true);
      const dadosAtualizados = {
        nome: nome.trim(),
        especie: especie.trim().toLowerCase(),
        raca: raca.trim(),
        idade: idade.trim(),
        porte: porte.trim().toLowerCase(),
        descricao: descricao.trim(),
        status,
        ongId: pet.ongId,
      };

      await petService.atualizar(petId, dadosAtualizados);
      setModalVisivel(false);
      await carregarDetalhes();
      Alert.alert('Sucesso', 'Dados do pet atualizados com sucesso!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar os dados do pet.');
    } finally {
      setProcessando(false);
    }
  };

  const handleMarcarComoAdotado = async () => {
    try {
      setProcessando(true);
      const dadosAtualizados = {
        nome: pet.nome,
        especie: pet.especie,
        raca: pet.raca,
        idade: pet.idade,
        porte: pet.porte,
        descricao: pet.descricao,
        ongId: pet.ongId,
        status: 'adotado',
      };

      await petService.atualizar(petId, dadosAtualizados);
      await carregarDetalhes();
      Alert.alert('Parabéns!', `${pet.nome} foi marcado como adotado!`);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar o status do pet.');
    } finally {
      setProcessando(false);
    }
  };

  const handleConfirmarExclusao = () => {
    Alert.alert(
      'Excluir Pet',
      `Tem certeza que deseja excluir "${pet?.nome}"? Essa ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              setProcessando(true);
              await petService.deletar(petId);
              Alert.alert('Excluído', 'Pet removido com sucesso.');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir o pet.');
            } finally {
              setProcessando(false);
            }
          },
        },
      ]
    );
  };

  if (carregando) {
    return <LoadingState mensagem="Carregando detalhes do pet..." />;
  }

  if (erro || !pet) {
    return <ErrorState mensagem={erro || 'Pet não encontrado.'} onRetry={carregarDetalhes} />;
  }

  const adotado = pet.status === 'adotado';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.topoCard}>
          <Text style={styles.nomePet}>{pet.nome}</Text>
          <View style={[styles.badgeStatus, adotado ? styles.badgeAdotado : styles.badgeDisponivel]}>
            <Text style={[styles.badgeTexto, adotado ? styles.textoAdotado : styles.textoDisponivel]}>
              {adotado ? 'Adotado' : 'Disponível'}
            </Text>
          </View>
        </View>

        <View style={styles.linhaInfo}>
          <Text style={styles.label}>Espécie:</Text>
          <Text style={styles.valor}>{pet.especie || 'Não informada'}</Text>
        </View>

        <View style={styles.linhaInfo}>
          <Text style={styles.label}>Raça:</Text>
          <Text style={styles.valor}>{pet.raca || 'SRD (Sem raça definida)'}</Text>
        </View>

        <View style={styles.linhaInfo}>
          <Text style={styles.label}>Idade:</Text>
          <Text style={styles.valor}>{pet.idade || 'Não informada'}</Text>
        </View>

        <View style={styles.linhaInfo}>
          <Text style={styles.label}>Porte:</Text>
          <Text style={styles.valor}>{pet.porte || 'Não informado'}</Text>
        </View>

        {pet.descricao ? (
          <View style={styles.blocoDescricao}>
            <Text style={styles.label}>Sobre o pet:</Text>
            <Text style={styles.descricaoTexto}>{pet.descricao}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.subtituloSecao}>ONG Responsável</Text>
        {ong ? (
          <>
            <View style={styles.linhaInfo}>
              <Text style={styles.label}>Nome:</Text>
              <Text style={styles.valor}>{ong.nome}</Text>
            </View>
            <View style={styles.linhaInfo}>
              <Text style={styles.label}>Cidade/UF:</Text>
              <Text style={styles.valor}>
                {ong.cidade} - {ong.estado}
              </Text>
            </View>
            <View style={styles.linhaInfo}>
              <Text style={styles.label}>Telefone:</Text>
              <Text style={styles.valor}>{ong.telefone}</Text>
            </View>
            <View style={styles.linhaInfo}>
              <Text style={styles.label}>E-mail:</Text>
              <Text style={styles.valor}>{ong.email}</Text>
            </View>
          </>
        ) : (
          <Text style={styles.textoSemOng}>Informações da ONG não disponíveis.</Text>
        )}
      </View>

      <View style={styles.acoesContainer}>
        {!adotado && (
          <TouchableOpacity
            style={[styles.botao, styles.botaoAdotar]}
            onPress={handleMarcarComoAdotado}
            disabled={processando}
          >
            <Text style={styles.botaoTexto}>Marcar como Adotado</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.botao, styles.botaoEditar]}
          onPress={abrirModalEdicao}
          disabled={processando}
        >
          <Text style={styles.botaoTexto}>Editar Dados do Pet</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.botao, styles.botaoExcluir]}
          onPress={handleConfirmarExclusao}
          disabled={processando}
        >
          <Text style={styles.botaoTexto}>Excluir Pet</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisivel}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisivel(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalConteudo}>
            <Text style={styles.modalTitulo}>Editar Pet</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Nome *</Text>
              <TextInput
                style={styles.input}
                value={nome}
                onChangeText={setNome}
                placeholder="Nome do pet"
              />

              <Text style={styles.inputLabel}>Espécie * (cachorro / gato)</Text>
              <TextInput
                style={styles.input}
                value={especie}
                onChangeText={setEspecie}
                placeholder="Ex: cachorro ou gato"
              />

              <Text style={styles.inputLabel}>Raça</Text>
              <TextInput
                style={styles.input}
                value={raca}
                onChangeText={setRaca}
                placeholder="Ex: Vira-lata, Siamês"
              />

              <Text style={styles.inputLabel}>Idade</Text>
              <TextInput
                style={styles.input}
                value={idade}
                onChangeText={setIdade}
                placeholder="Ex: 2 anos"
              />

              <Text style={styles.inputLabel}>Porte * (pequeno / medio / grande)</Text>
              <TextInput
                style={styles.input}
                value={porte}
                onChangeText={setPorte}
                placeholder="Ex: pequeno, medio ou grande"
              />

              <Text style={styles.inputLabel}>Descrição</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                value={descricao}
                onChangeText={setDescricao}
                placeholder="Características e temperamento"
                multiline
                numberOfLines={3}
              />

              <Text style={styles.inputLabel}>Status</Text>
              <View style={styles.statusSelector}>
                <TouchableOpacity
                  style={[styles.chipStatus, status === 'disponivel' && styles.chipStatusAtivo]}
                  onPress={() => setStatus('disponivel')}
                >
                  <Text
                    style={[
                      styles.chipStatusTexto,
                      status === 'disponivel' && styles.chipStatusTextoAtivo,
                    ]}
                  >
                    Disponível
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.chipStatus, status === 'adotado' && styles.chipStatusAtivo]}
                  onPress={() => setStatus('adotado')}
                >
                  <Text
                    style={[
                      styles.chipStatusTexto,
                      status === 'adotado' && styles.chipStatusTextoAtivo,
                    ]}
                  >
                    Adotado
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={[styles.modalBotao, styles.modalBotaoCancelar]}
                onPress={() => setModalVisivel(false)}
                disabled={processando}
              >
                <Text style={styles.modalBotaoCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBotao, styles.modalBotaoSalvar]}
                onPress={handleSalvarEdicao}
                disabled={processando}
              >
                <Text style={styles.botaoTexto}>
                  {processando ? 'Salvando...' : 'Salvar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  topoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  nomePet: { fontSize: 22, fontWeight: '700', color: '#111827', flex: 1 },
  badgeStatus: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  badgeDisponivel: { backgroundColor: '#DCFCE7' },
  badgeAdotado: { backgroundColor: '#E5E7EB' },
  badgeTexto: { fontSize: 12, fontWeight: '700' },
  textoDisponivel: { color: '#15803D' },
  textoAdotado: { color: '#374151' },
  subtituloSecao: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginBottom: 10 },
  linhaInfo: { flexDirection: 'row', marginBottom: 8 },
  label: { fontWeight: '600', color: '#4B5563', width: 95, fontSize: 14 },
  valor: { color: '#111827', flex: 1, fontSize: 14, textTransform: 'capitalize' },
  blocoDescricao: { marginTop: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  descricaoTexto: { color: '#374151', fontSize: 14, marginTop: 4, lineHeight: 20 },
  textoSemOng: { color: '#6B7280', fontSize: 14, fontStyle: 'italic' },
  acoesContainer: { gap: 10 },
  botao: { paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  botaoAdotar: { backgroundColor: '#16A34A' },
  botaoEditar: { backgroundColor: '#2563EB' },
  botaoExcluir: { backgroundColor: '#DC2626' },
  botaoTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalConteudo: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    maxHeight: '85%',
  },
  modalTitulo: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 12 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 4, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  inputMultiline: { height: 75, textAlignVertical: 'top' },
  statusSelector: { flexDirection: 'row', gap: 10, marginTop: 4, marginBottom: 12 },
  chipStatus: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
  },
  chipStatusAtivo: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  chipStatusTexto: { color: '#374151', fontWeight: '600', fontSize: 13 },
  chipStatusTextoAtivo: { color: '#FFFFFF' },
  modalBotoes: { flexDirection: 'row', gap: 10, marginTop: 14 },
  modalBotao: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  modalBotaoCancelar: { backgroundColor: '#E5E7EB' },
  modalBotaoCancelarTexto: { color: '#1F2937', fontWeight: '600', fontSize: 14 },
  modalBotaoSalvar: { backgroundColor: '#2563EB' },
});