import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { petService, ongService } from '../services/api';
import { LoadingState, ErrorState } from '../components/FeedbackState';

const OPCOES_ESPECIE = [
  { label: 'Cachorro', valor: 'cachorro' },
  { label: 'Gato', valor: 'gato' },
];

const OPCOES_PORTE = [
  { label: 'Pequeno', valor: 'pequeno' },
  { label: 'Médio', valor: 'medio' },
  { label: 'Grande', valor: 'grande' },
];

export default function CadastroPetScreen({ navigation }) {
  const [ongs, setOngs] = useState([]);
  const [carregandoOngs, setCarregandoOngs] = useState(true);
  const [erroOngs, setErroOngs] = useState('');

  const [nome, setNome] = useState('');
  const [especie, setEspecie] = useState('');
  const [raca, setRaca] = useState('');
  const [idade, setIdade] = useState('');
  const [porte, setPorte] = useState('');
  const [descricao, setDescricao] = useState('');
  const [ongId, setOngId] = useState('');

  const [enviando, setEnviando] = useState(false);

  const carregarOngs = useCallback(async () => {
    try {
      setErroOngs('');
      setCarregandoOngs(true);
      const listaOngs = await ongService.listar();
      setOngs(listaOngs);
    } catch (error) {
      setErroOngs('Não foi possível carregar as ONGs. Verifique a conexão com a API.');
    } finally {
      setCarregandoOngs(false);
    }
  }, []);

  useEffect(() => {
    carregarOngs();
  }, [carregarOngs]);

  const handleCadastrar = async () => {
    if (!nome.trim() || !especie || !porte || !ongId) {
      Alert.alert(
        'Campos obrigatórios',
        'Preencha o nome, selecione a espécie, o porte e a ONG responsável antes de enviar.'
      );
      return;
    }

    try {
      setEnviando(true);

      const novoPet = {
        nome: nome.trim(),
        especie,
        raca: raca.trim(),
        idade: idade.trim(),
        porte,
        descricao: descricao.trim(),
        ongId,
      };

      await petService.criar(novoPet);

      Alert.alert('Sucesso', 'Pet cadastrado com sucesso!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      const mensagemErro =
        error.response?.data?.mensagem || 'Não foi possível cadastrar o pet. Tente novamente.';
      Alert.alert('Erro ao cadastrar', mensagemErro);
    } finally {
      setEnviando(false);
    }
  };

  if (carregandoOngs) {
    return <LoadingState mensagem="Carregando ONGs disponíveis..." />;
  }

  if (erroOngs) {
    return <ErrorState mensagem={erroOngs} onRetry={carregarOngs} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.tituloSecao}>Dados do Pet</Text>

        <Text style={styles.inputLabel}>Nome *</Text>
        <TextInput
          style={styles.input}
          value={nome}
          onChangeText={setNome}
          placeholder="Ex: Rex, Mia"
          placeholderTextColor="#9CA3AF"
        />

        <Text style={styles.inputLabel}>Espécie *</Text>
        <View style={styles.chipsRow}>
          {OPCOES_ESPECIE.map((item) => {
            const ativo = especie === item.valor;
            return (
              <TouchableOpacity
                key={item.valor}
                style={[styles.chip, ativo && styles.chipAtivo]}
                onPress={() => setEspecie(item.valor)}
              >
                <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.inputLabel}>Porte *</Text>
        <View style={styles.chipsRow}>
          {OPCOES_PORTE.map((item) => {
            const ativo = porte === item.valor;
            return (
              <TouchableOpacity
                key={item.valor}
                style={[styles.chip, ativo && styles.chipAtivo]}
                onPress={() => setPorte(item.valor)}
              >
                <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.inputLabel}>Raça</Text>
        <TextInput
          style={styles.input}
          value={raca}
          onChangeText={setRaca}
          placeholder="Ex: Vira-lata, Siamês"
          placeholderTextColor="#9CA3AF"
        />

        <Text style={styles.inputLabel}>Idade</Text>
        <TextInput
          style={styles.input}
          value={idade}
          onChangeText={setIdade}
          placeholder="Ex: 2 anos, 6 meses"
          placeholderTextColor="#9CA3AF"
        />

        <Text style={styles.inputLabel}>Descrição</Text>
        <TextInput
          style={[styles.input, styles.inputMultiline]}
          value={descricao}
          onChangeText={setDescricao}
          placeholder="Características, vacinas, temperamento..."
          placeholderTextColor="#9CA3AF"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.tituloSecao}>ONG Responsável *</Text>

        {ongs.length === 0 ? (
          <View style={styles.semOngContainer}>
            <Text style={styles.textoSemOng}>
              Nenhuma ONG cadastrada. Cadastre uma ONG antes de registrar um pet.
            </Text>
            <TouchableOpacity
              style={styles.btnIrOngs}
              onPress={() => navigation.navigate('GestaoOngs')}
            >
              <Text style={styles.btnIrOngsTexto}>Ir para Gestão de ONGs</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.listaOngs}>
            {ongs.map((ong) => {
              const selecionada = ongId === ong.id;
              return (
                <TouchableOpacity
                  key={ong.id}
                  style={[styles.ongItem, selecionada && styles.ongItemSelecionada]}
                  onPress={() => setOngId(ong.id)}
                >
                  <View style={styles.ongRadio}>
                    {selecionada && <View style={styles.ongRadioInterno} />}
                  </View>
                  <View style={styles.ongInfo}>
                    <Text style={[styles.ongNome, selecionada && styles.ongNomeSelecionada]}>
                      {ong.nome}
                    </Text>
                    {ong.cidade ? (
                      <Text style={styles.ongCidade}>
                        {ong.cidade} {ong.estado ? `- ${ong.estado}` : ''}
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      <TouchableOpacity
        style={[
          styles.btnSalvar,
          (enviando || ongs.length === 0) && styles.btnDesabilitado,
        ]}
        onPress={handleCadastrar}
        disabled={enviando || ongs.length === 0}
      >
        <Text style={styles.btnSalvarTexto}>
          {enviando ? 'Cadastrando...' : 'Cadastrar Pet'}
        </Text>
      </TouchableOpacity>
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
  tituloSecao: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  inputMultiline: {
    height: 80,
    textAlignVertical: 'top',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
  },
  chipAtivo: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  chipTexto: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 13,
  },
  chipTextoAtivo: {
    color: '#FFFFFF',
  },
  semOngContainer: {
    paddingVertical: 8,
    gap: 10,
  },
  textoSemOng: {
    color: '#6B7280',
    fontSize: 14,
  },
  btnIrOngs: {
    backgroundColor: '#374151',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnIrOngsTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  listaOngs: {
    gap: 8,
    marginTop: 4,
  },
  ongItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
  },
  ongItemSelecionada: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  ongRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  ongRadioInterno: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2563EB',
  },
  ongInfo: {
    flex: 1,
  },
  ongNome: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  ongNomeSelecionada: {
    color: '#1D4ED8',
  },
  ongCidade: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  btnSalvar: {
    backgroundColor: '#16A34A',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnDesabilitado: {
    backgroundColor: '#9CA3AF',
  },
  btnSalvarTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});