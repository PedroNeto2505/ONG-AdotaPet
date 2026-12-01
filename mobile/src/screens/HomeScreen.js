import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { petService } from '../services/api';
import { LoadingState, ErrorState } from '../components/FeedbackState';

export default function HomeScreen({ navigation }) {
  const [totalPets, setTotalPets] = useState(null);
  const [erro, setErro] = useState(null);

  async function testarConexao() {
    setErro(null);
    setTotalPets(null);
    try {
      const pets = await petService.listar();
      setTotalPets(pets.length);
    } catch (e) {
      setErro('Falha ao conectar com a API. Verifique o IP e se o servidor está rodando.');
    }
  }

  useEffect(() => {
    testarConexao();
  }, []);

  if (erro) return <ErrorState mensagem={erro} onRetry={testarConexao} />;
  if (totalPets === null) return <LoadingState mensagem="Conectando à API AdotaPet..." />;

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>AdotaPet Mobile</Text>
      <Text style={styles.subtitulo}>Conexão OK! Pets cadastrados na API: {totalPets}</Text>

      {/* Membro 5: atalho para a gestão de ONGs */}
      <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('ListaOngs')}>
        <Text style={styles.botaoTexto}>Gerenciar ONGs</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  subtitulo: { fontSize: 16, color: '#16A34A', textAlign: 'center' },
  botao: { marginTop: 24, backgroundColor: '#4F46E5', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  botaoTexto: { color: '#FFF', fontWeight: 'bold' },
});
