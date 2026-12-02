// Converte um erro do axios em uma mensagem amigável para o usuário.
export function mensagemDeErro(erro) {
  if (erro.response) {
    // A API respondeu com erro (400, 404...). Ela envia { mensagem: '...' }.
    return erro.response.data?.mensagem || 'A API retornou uma resposta inválida.';
  }
  if (erro.request) {
    // Não houve resposta: servidor desligado, IP errado ou sem rede.
    return 'Falha de conexão. Verifique se a API está rodando e se o IP em services/api.js está correto.';
  }
  return 'Ocorreu um erro inesperado. Tente novamente.';
}
