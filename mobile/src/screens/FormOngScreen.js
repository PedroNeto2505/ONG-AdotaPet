import React, { useState, useLayoutEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { ongService } from '../services/api';
import { validarOng } from '../utils/validacaoOng';
import { mensagemDeErro } from '../utils/erroApi';

// Tela única para cadastrar (sem params) e editar (route.params.ong) uma ONG.
export default function FormOngScreen({ navigation, route }) {
  const ongEdicao = route.params?.ong;
  const editando = !!ongEdicao;

  const [form, setForm] = useState({
    nome: ongEdicao?.nome || '',
    email: ongEdicao?.email || '',
    telefone: ongEdicao?.telefone || '',
    cidade: ongEdicao?.cidade || '',
    estado: ongEdicao?.estado || '',
  });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: editando ? 'Editar ONG' : 'Nova ONG' });
  }, [navigation, editando]);

  const alterar = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
    if (erros[campo]) setErros((atual) => ({ ...atual, [campo]: undefined }));
  };

  const salvar = async () => {
    const errosValidacao = validarOng(form);
    setErros(errosValidacao);
    if (Object.keys(errosValidacao).length > 0) return;

    const dados = {
      nome: form.nome.trim(),
      email: form.email.trim().toLowerCase(),
      telefone: form.telefone.trim(),
      cidade: form.cidade.trim(),
      estado: form.estado.trim().toUpperCase(),
    };

    setSalvando(true);
    try {
      if (editando) await ongService.atualizar(ongEdicao.id, dados);
      else await ongService.criar(dados);

      Alert.alert('Pronto!', editando ? 'ONG atualizada com sucesso.' : 'ONG cadastrada com sucesso.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Não foi possível salvar', mensagemDeErro(e));
    } finally {
      setSalvando(false);
    }
  };

  const campo = (chave, rotulo, extras = {}) => (
    <View style={estilos.grupo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <TextInput
        style={[estilos.input, erros[chave] && estilos.inputErro]}
        value={form[chave]}
        onChangeText={(v) => alterar(chave, v)}
        editable={!salvando}
        {...extras}
      />
      {!!erros[chave] && <Text style={estilos.erro}>{erros[chave]}</Text>}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={estilos.container} keyboardShouldPersistTaps="handled">
        {campo('nome', 'Nome da ONG', { placeholder: 'Ex.: ONG Amigos dos Gatos' })}
        {campo('email', 'E-mail', {
          placeholder: 'ong@email.com',
          keyboardType: 'email-address',
          autoCapitalize: 'none',
          autoCorrect: false,
        })}
        {campo('telefone', 'Telefone (com DDD)', { placeholder: '88999999999', keyboardType: 'phone-pad' })}
        {campo('cidade', 'Cidade', { placeholder: 'Ex.: Quixadá' })}
        {campo('estado', 'Estado (UF)', { placeholder: 'CE', maxLength: 2, autoCapitalize: 'characters' })}

        <TouchableOpacity style={[estilos.botao, salvando && estilos.botaoOff]} onPress={salvar} disabled={salvando}>
          {salvando ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={estilos.botaoTexto}>{editando ? 'Salvar alterações' : 'Cadastrar ONG'}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#F5F5F5', flexGrow: 1 },
  grupo: { marginBottom: 14 },
  rotulo: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: '#333' },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  inputErro: { borderColor: '#DC2626' },
  erro: { color: '#DC2626', fontSize: 12, marginTop: 4 },
  botao: { backgroundColor: '#4F46E5', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  botaoOff: { opacity: 0.7 },
  botaoTexto: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
