// Troque "SEU_IP_AQUI" pelo IPv4 do seu PC na rede Wi-Fi (ex: http://192.168.1.15:3000)
// Não use "localhost" se for testar no celular pelo Expo Go!
export const BASE_URL = 'http://192.168.31.232:3000';

async function request(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (response.status === 204) {
    return { data: null };
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const mensagem = data?.mensagem || `Erro na requisição (${response.status})`;
    throw new Error(mensagem);
  }

  return { data };
}

export const api = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  put: (endpoint, body) =>
    request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
};

export default api;