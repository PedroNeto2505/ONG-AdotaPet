## Identificação da Equipe

Disciplina: Programação para Dispositivos Móveis
Período: 2026.2
Projeto: AdotaPet
Equipe: [Número da equipe]

| Nome completo | Matrícula | Turma | Turno | GitHub |
|---|---|---|---|---|
| João Alves Lima de Holanda | 500811 | T02A | Noite | [@JoaoAlves-Web](https://github.com/JoaoAlves-Web) |
| Ricardo Moises Nunes Almeida | 563643 | T02A | Noite | [@Ricardolg11](https://github.com/Ricardolg11) |
| José Pedro de Sousa Neto | 604671 | T02A | Noite | [@PedroNeto2505](https://github.com/PedroNeto2505) |
| Márlon Victor Barbosa da Silva | 600710 | T01 | Tarde | [@marlongrattward](https://github.com/marlongrattward) |
| Douglas Teófilo Cavalcante da Silva | 564635 | T01 | TARDE  | [@Douglasteofilo-hub](https://github.com/Douglasteofilo-hub) |

### Descrição do projeto

Muitas ONGs de proteção animal do interior do Ceará divulgam os animais para adoção em grupos de mensagens e redes
sociais, sem um lugar único e organizado onde o interessado possa consultar quem está disponível. O **AdotaPet** é um
aplicativo mobile que resolve esse problema: reúne os pets de várias ONGs em um só feed, com os dados de contato da ONG
responsável.

**Público-alvo:** pessoas que querem adotar um animal e ONGs que precisam divulgar e manter atualizada a lista de
animais disponíveis.

**Caso de uso:** uma ONG de Quixadá cadastra a gata "Café" no aplicativo. Uma pessoa interessada abre o feed, filtra por
espécie "Gato", abre os detalhes de Café, vê o e-mail e o telefone da ONG e entra em contato. Quando a adoção é feita,
a ONG marca Café como "adotado" e ela deixa de aparecer como disponível.

**Funcionalidades:**
- Pets: listagem com filtro por espécie, detalhes (com os dados da ONG vinculada), cadastro, edição, marcar como adotado e exclusão.
- ONGs: listagem, cadastro e edição, com validação de campos e e-mail.
- Indicadores de carregamento, mensagens de sucesso e erro, e tratamento de lista vazia e falha de conexão.

### API REST

**Tecnologias:** JavaScript (Node.js com ES Modules), Express 5, CORS, persistência em arquivos JSON, Git e GitHub.

**Execução:**
- Pré-requisitos: [Node.js](https://nodejs.org/) 18 ou superior e Git.
- Instalação e comandos (na raiz do repositório):

```bash
git clone <URL-DO-REPOSITORIO>
cd <PASTA-DO-REPOSITORIO>
git checkout develop
npm install
npm run dev      # desenvolvimento (reinicia ao salvar)
# ou: npm start  # execução normal
```

- A API sobe em `http://localhost:3000`. Acessando essa URL, deve aparecer `{"mensagem":"API de Adoção de Pets funcionando!"}`.
- Variáveis de ambiente: não há. A porta (3000) está fixa em `src/server.js`.

**Entidades:**

| Entidade | Atributos |
|---|---|
| ONG | `id` (UUID), `nome`, `email`, `telefone`, `cidade`, `estado` |
| Pet | `id` (UUID), `nome`, `especie`, `porte`, `idade`, `status` (`disponivel` ou `adotado`), `ongId` (referência à ONG) |

**Endpoints:**

| Método | Rota | Finalidade | Exemplo de entrada → saída |
|---|---|---|---|
| GET | `/pets` | Lista pets (filtro opcional `?especie=gato`) | → `200` lista de pets |
| GET | `/pets/:id` | Detalhes do pet com a ONG vinculada | → `200` `{ ...pet, "ong": { ... } }` |
| POST | `/pets` | Cadastra um pet | `{"nome":"Café","especie":"Gato","porte":"Pequeno","idade":"5 anos","ongId":"<id>"}` → `201` pet criado |
| PUT | `/pets/:id` | Atualiza um pet (inclui `status`) | `{"status":"adotado"}` → `200` pet atualizado |
| DELETE | `/pets/:id` | Exclui um pet | → `204` sem conteúdo |
| GET | `/ongs` | Lista ONGs | → `200` lista de ONGs |
| GET | `/ongs/:id` | Busca uma ONG | → `200` ONG |
| POST | `/ongs` | Cadastra uma ONG | `{"nome":"ONG para gatos","email":"ong@email.com","telefone":"88999999999","cidade":"Quixadá","estado":"CE"}` → `201` ONG criada |
| PUT | `/ongs/:id` | Atualiza uma ONG (só os campos enviados) | `{"telefone":"88988888888"}` → `200` ONG atualizada |

**Validações:**

| Situação | Resposta |
|---|---|
| ONG sem algum dos campos nome, e-mail, telefone, cidade ou estado | `400` `{"mensagem":"Preencha todos os campos obrigatórios."}` |
| E-mail de ONG já cadastrado | `400` `{"mensagem":"Este e-mail de ONG já está em uso."}` |
| Pet sem nome, espécie, porte ou `ongId` | `400` `{"mensagem":"Nome, espécie, porte e ongId são obrigatórios."}` |
| Pet com `ongId` inexistente | `404` `{"mensagem":"ONG informada não existe."}` |
| Pet ou ONG não encontrado (consulta, atualização ou remoção) | `404` com mensagem descritiva |

O aplicativo também valida os formulários antes de enviar: nome da ONG com pelo menos 3 letras, e-mail em formato válido,
telefone com 10 ou 11 dígitos (com DDD), cidade preenchida e UF com 2 letras.

**Persistência:** os dados ficam em arquivos JSON na pasta `data/` (`pets.json` e `ongs.json`), lidos e gravados pelo
módulo `src/utils/database.js`. Como é arquivo, os dados continuam disponíveis depois de reiniciar a API e o aplicativo.

### Aplicação mobile

**Protótipo:** [link do Figma com pelo menos três telas]

**Tecnologias:** React Native (Expo), React Navigation (native stack) e Axios.

**Execução:**

```bash
cd mobile
npm install
npx expo start
```

Escaneie o QR Code com o app Expo Go ou abra em um emulador. A API precisa estar rodando.

**Configuração do endereço da API:** ajuste `API_BASE_URL` em `mobile/src/services/api.js`.

| Onde o app roda | URL |
|---|---|
| Emulador Android | `http://10.0.2.2:3000` |
| Simulador iOS | `http://localhost:3000` |
| Celular físico (Expo Go) | `http://<IP-DO-SEU-PC>:3000` |

No celular físico, o PC e o celular precisam estar na mesma rede Wi-Fi. O IP do PC aparece com `ipconfig` (Windows)
ou `ifconfig` (Linux/macOS).

**Telas implementadas:** [atualize conforme o desenvolvimento: feed de pets, detalhes do pet, cadastro de pet,
listagem de ONGs, cadastro e edição de ONG].

### Organização Git

**main:** versão estável e entregável do projeto.
**develop:** integração das funcionalidades em desenvolvimento.
**feature/*:** uma branch por funcionalidade, integrada à `develop` por Pull Request: `feature/setup-base`,
`feature/listagem-pets`, `feature/feed`, `feature/detalhes-edicao-pet`, `feature/cadastroPet` e `feature/gestao-ongs`.

**Contribuições:**

| Integrante | Responsabilidade | Branch |
|---|---|---|
| Membro 1 – Ricardo Moises Nunes Almeida | Base e infraestrutura: projeto Expo, navegação, `services/api.js`, componentes de feedback | `feature/setup-base`
| Membro 2 – José Pedro de Sousa Neto | Feed de pets: listagem, filtro por espécie, tratamento de lista vazia e erro de conexão | `feature/listagem-pets`
| Membro 3 – Márlon Victor Barbosa da Silva | Detalhes do pet, edição, marcar como adotado e exclusão com confirmação | `feature/detalhes-edicao-pet` 
| Membro 4 – Douglas Teófilo Cavalcante da Silva | Cadastro de pet com seletor de ONG e validação | `feature/cadastroPet` 
| Membro 5 – João Alves Lima de Holanda  | Gestão de ONGs (listagem, cadastro, edição com validação) e README | `feature/gestao-ongs` 
