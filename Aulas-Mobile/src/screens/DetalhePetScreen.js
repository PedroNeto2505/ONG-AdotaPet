import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import api from '../services/api';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

export default function DetalhePetScreen({ route, navigation, petIdTeste }) {
  // Pega o ID vindo da navegação (Membro 2) ou usa o ID de teste
  const petId = route?.params?.petId || petIdTeste;

  const [pet, setPet] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState(null);

  // Estados do Modal de Edição
  const [modalVisivel, setModalVisivel] = useState(false);
  const [nome, setNome] = useState('');
  const [especie, setEspecie] = useState('');
  const [porte, setPorte] = useState('');
  const [idade, setIdade] = useState('');
  const [status, setStatus] = useState('disponivel');

  // 1. Buscar detalhes do Pet + ONG vinculada (GET /pets/:id)
  const carregarDetalhes = useCallback(async () => {
    try {
      setCarregando(true);
      setErro(null);
      const response = await api.get(`/pets/${petId}`);
      setPet(response.data);
    } catch (err) {
      setErro(err.message || 'Erro ao carregar os detalhes do pet.');
    } finally {
      setCarregando(false);
    }
  }, [petId]);

  useEffect(() => {
    carregarDetalhes();
  }, [carregarDetalhes]);

  // Abre o modal já preenchido com os dados atuais
  function abrirModalEdicao() {
    if (!pet) return;
    setNome(pet.nome || '');
    setEspecie(pet.especie || '');
    setPorte(pet.porte || '');
    setIdade(pet.idade || '');
    setStatus(pet.status || 'disponivel');
    setModalVisivel(true);
  }

  // 2A. Salvar edição dos dados do Pet (PUT /pets/:id)
  async function handleSalvarEdicao() {
    if (!nome.trim() || !especie.trim() || !porte.trim()) {
      Alert.alert(
        'Campos obrigatórios',
        'Preencha pelo menos Nome, Espécie e Porte antes de salvar.'
      );
      return;
    }

    try {
      setProcessando(true);
      const response = await api.put(`/pets/${petId}`, {
        nome: nome.trim(),
        especie: especie.trim(),
        porte: porte.trim(),
        idade: idade.trim() || 'Não informada',
        status,
      });

      // Mantém o objeto "ong" já carregado e atualiza os dados do pet
      setPet((anterior) => ({
        ...anterior,
        ...response.data,
      }));
      setModalVisivel(false);
      Alert.alert('Sucesso', 'Dados do pet atualizados com sucesso!');
    } catch (err) {
      Alert.alert('Erro ao atualizar', err.message);
    } finally {
      setProcessando(false);
    }
  }

  // 2B. Botão rápido para marcar como "adotado" (PUT /pets/:id)
  async function handleMarcarComoAdotado() {
    try {
      setProcessando(true);
      const response = await api.put(`/pets/${petId}`, {
        status: 'adotado',
      });

      setPet((anterior) => ({
        ...anterior,
        ...response.data,
      }));
      Alert.alert('Parabéns!', `${pet.nome} foi marcado como adotado!`);
    } catch (err) {
      Alert.alert('Erro', err.message);
    } finally {
      setProcessando(false);
    }
  }

  // 3. Excluir Pet com alerta de confirmação (DELETE /pets/:id)
  function confirmarExclusao() {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir o pet "${pet?.nome}"? Essa ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: executarExclusao,
        },
      ]
    );
  }

  async function executarExclusao() {
    try {
      setProcessando(true);
      await api.delete(`/pets/${petId}`);
      Alert.alert('Excluído', 'Pet removido com sucesso!', [
        {
          text: 'OK',
          onPress: () => {
            if (navigation?.canGoBack?.()) {
              navigation.goBack();
            }
          },
        },
      ]);
    } catch (err) {
      Alert.alert('Erro ao excluir', err.message);
    } finally {
      setProcessando(false);
    }
  }

  if (carregando) {
    return <Loading mensagem="Buscando informações do pet..." />;
  }

  if (erro) {
    return <ErrorMessage mensagem={erro} onRetry={carregarDetalhes} />;
  }

  if (!pet) {
    return <ErrorMessage mensagem="Pet não encontrado." onRetry={carregarDetalhes} />;
  }

  const isAdotado = pet.status?.toLowerCase() === 'adotado';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      {/* Cabeçalho com Nome e Status */}
      <View style={styles.card}>
        <View style={styles.headerLinha}>
          <Text style={styles.nomePet}>{pet.nome}</Text>
          <View
            style={[
              styles.badgeStatus,
              isAdotado ? styles.badgeAdotado : styles.badgeDisponivel,
            ]}
          >
            <Text style={styles.textoBadge}>
              {isAdotado ? 'Adotado' : 'Disponível'}
            </Text>
          </View>
        </View>

        <Text style={styles.secaoTitulo}>Informações do Pet</Text>
        <Text style={styles.infoLinha}>
          <Text style={styles.label}>Espécie: </Text>
          {pet.especie}
        </Text>
        <Text style={styles.infoLinha}>
          <Text style={styles.label}>Porte: </Text>
          {pet.porte}
        </Text>
        <Text style={styles.infoLinha}>
          <Text style={styles.label}>Idade: </Text>
          {pet.idade}
        </Text>
      </View>

      {/* Card da ONG Vinculada */}
      <View style={styles.card}>
        <Text style={styles.secaoTitulo}>ONG Responsável</Text>
        {pet.ong ? (
          <>
            <Text style={styles.nomeOng}>{pet.ong.nome}</Text>
            <Text style={styles.infoLinha}>
              <Text style={styles.label}>Cidade/UF: </Text>
              {pet.ong.cidade} - {pet.ong.estado}
            </Text>
            <Text style={styles.infoLinha}>
              <Text style={styles.label}>Telefone: </Text>
              {pet.ong.telefone}
            </Text>
            <Text style={styles.infoLinha}>
              <Text style={styles.label}>E-mail: </Text>
              {pet.ong.email}
            </Text>
          </>
        ) : (
          <Text style={styles.infoLinha}>Nenhuma ONG vinculada a este pet.</Text>
        )}
      </View>

      {/* Botões de Ação */}
      {processando ? (
        <ActivityIndicator size="large" color="#2E7D32" style={{ marginVertical: 16 }} />
      ) : (
        <View style={styles.acoesContainer}>
          {!isAdotado && (
            <TouchableOpacity
              style={[styles.botao, styles.botaoAdotar]}
              onPress={handleMarcarComoAdotado}
            >
              <Text style={styles.textoBotao}>Marcar como Adotado</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.botao, styles.botaoEditar]}
            onPress={abrirModalEdicao}
          >
            <Text style={styles.textoBotao}>Editar Dados do Pet</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.botao, styles.botaoExcluir]}
            onPress={confirmarExclusao}
          >
            <Text style={styles.textoBotao}>Excluir Pet</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Modal de Edição */}
      <Modal
        visible={modalVisivel}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisivel(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>Editar Pet</Text>

            <Text style={styles.inputLabel}>Nome *</Text>
            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Nome do pet"
            />

            <Text style={styles.inputLabel}>Espécie *</Text>
            <TextInput
              style={styles.input}
              value={especie}
              onChangeText={setEspecie}
              placeholder="Ex: Cachorro, Gato"
            />

            <Text style={styles.inputLabel}>Porte *</Text>
            <TextInput
              style={styles.input}
              value={porte}
              onChangeText={setPorte}
              placeholder="Ex: Pequeno, Médio, Grande"
            />

            <Text style={styles.inputLabel}>Idade</Text>
            <TextInput
              style={styles.input}
              value={idade}
              onChangeText={setIdade}
              placeholder="Ex: 2 anos"
            />

            <Text style={styles.inputLabel}>Status de Adoção</Text>
            <View style={styles.statusOpcoes}>
              <TouchableOpacity
                style={[
                  styles.opcaoStatus,
                  status === 'disponivel' && styles.opcaoStatusAtiva,
                ]}
                onPress={() => setStatus('disponivel')}
              >
                <Text
                  style={[
                    styles.textoOpcaoStatus,
                    status === 'disponivel' && styles.textoOpcaoAtiva,
                  ]}
                >
                  Disponível
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.opcaoStatus,
                  status === 'adotado' && styles.opcaoStatusAtiva,
                ]}
                onPress={() => setStatus('adotado')}
              >
                <Text
                  style={[
                    styles.textoOpcaoStatus,
                    status === 'adotado' && styles.textoOpcaoAtiva,
                  ]}
                >
                  Adotado
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={[styles.modalBotao, styles.modalCancelar]}
                onPress={() => setModalVisivel(false)}
              >
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBotao, styles.modalSalvar]}
                onPress={handleSalvarEdicao}
              >
                <Text style={styles.textoBotao}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  conteudo: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  headerLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    paddingBottom: 10,
  },
  nomePet: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222',
  },
  badgeStatus: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeDisponivel: {
    backgroundColor: '#E8F5E9',
  },
  badgeAdotado: {
    backgroundColor: '#E3F2FD',
  },
  textoBadge: {
    fontWeight: 'bold',
    fontSize: 13,
    color: '#1B5E20',
  },
  secaoTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
  },
  nomeOng: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },
  infoLinha: {
    fontSize: 15,
    color: '#444',
    marginBottom: 4,
  },
  label: {
    fontWeight: 'bold',
    color: '#222',
  },
  acoesContainer: {
    gap: 10,
  },
  botao: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  botaoAdotar: {
    backgroundColor: '#2E7D32',
  },
  botaoEditar: {
    backgroundColor: '#1565C0',
  },
  botaoExcluir: {
    backgroundColor: '#C62828',
  },
  textoBotao: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#444',
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    color: '#222',
  },
  statusOpcoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  opcaoStatus: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CCC',
    alignItems: 'center',
  },
  opcaoStatusAtiva: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  textoOpcaoStatus: {
    color: '#444',
    fontWeight: 'bold',
  },
  textoOpcaoAtiva: {
    color: '#FFF',
  },
  modalBotoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  modalBotao: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCancelar: {
    backgroundColor: '#EEE',
  },
  modalSalvar: {
    backgroundColor: '#2E7D32',
  },
  textoCancelar: {
    color: '#333',
    fontWeight: 'bold',
    fontSize: 15,
  },
});