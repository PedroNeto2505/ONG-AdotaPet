const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Retorna um objeto com a mensagem de erro de cada campo (objeto vazio = tudo válido).
export function validarOng({ nome, email, telefone, cidade, estado }) {
  const erros = {};

  if (!nome?.trim()) erros.nome = 'Informe o nome da ONG.';
  else if (nome.trim().length < 3) erros.nome = 'O nome deve ter pelo menos 3 letras.';

  if (!email?.trim()) erros.email = 'Informe o e-mail.';
  else if (!REGEX_EMAIL.test(email.trim())) erros.email = 'Digite um e-mail válido (ex.: ong@email.com).';

  const digitos = (telefone || '').replace(/\D/g, '');
  if (!digitos) erros.telefone = 'Informe o telefone.';
  else if (digitos.length < 10 || digitos.length > 11)
    erros.telefone = 'O telefone deve ter 10 ou 11 dígitos (com DDD).';

  if (!cidade?.trim()) erros.cidade = 'Informe a cidade.';

  if (!estado?.trim()) erros.estado = 'Informe o estado.';
  else if (!/^[A-Za-z]{2}$/.test(estado.trim())) erros.estado = 'Use a sigla com 2 letras (ex.: CE).';

  return erros;
}
