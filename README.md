# Gerador de cobranças

## Descrição

Projeto full stack inicial para criar cobranças, consultar pagamentos e receber atualizações de status via webhook. O gateway está isolado em uma camada própria para permitir integração com um ambiente sandbox.

## Tecnologias

- **Backend:** Node.js 20+, Express, Zod, SQLite com better-sqlite3, dotenv, Jest e Supertest.
- **Frontend:** React e Vite.
- **Infraestrutura:** Docker e Docker Compose.

## Como rodar

### Localmente

1. Copie `.env.example` para `.env` e preencha as configurações do sandbox (não use credenciais reais em commits).
2. Em um terminal, execute `cd backend && npm install && npm run dev`.
3. Em outro terminal, execute `cd frontend && npm install && npm run dev`.
4. Acesse <http://localhost:5173>. O Vite encaminha `/api` para o backend em `http://localhost:3000`.
5. Execute `cd backend && npm test` para rodar os testes.

### Com Docker Compose

Execute `docker compose up --build` na raiz e abra <http://localhost:8080>. O banco SQLite persiste no volume `payments-data`.

## Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| `PORT` | Porta HTTP do backend (padrão: `3000`). |
| `GATEWAY_BASE_URL` | URL base da API sandbox, sem credenciais. |
| `GATEWAY_TOKEN` | Token de acesso do sandbox; enviado como `Authorization: Bearer`. |
| `WEBHOOK_SECRET` | Segredo esperado no cabeçalho `x-webhook-secret` dos webhooks. |
| `DATABASE_PATH` | Caminho do arquivo SQLite (padrão: `./data/payments.sqlite`). |

O arquivo `.env.example` contém somente placeholders. Configure as variáveis reais localmente ou no ambiente de execução, nunca no controle de versão.

## Gateway escolhido

O adaptador `JuntosGateway` representa o gateway Juntos em sandbox, conforme solicitado. A URL e o token são configurações externas; nenhum endpoint ou credencial de produção é presumido. O contrato de integração deste esqueleto usa `POST /payments` e `GET /payments/:id`; ajuste o mapeamento do adaptador caso a documentação do sandbox defina outros caminhos ou formatos.

## Integração

`PaymentGateway` define `createPayment(input)` e `getPayment(id)`. O serviço de pagamentos depende desse contrato, não do provedor. A API grava cobranças no SQLite depois da criação no gateway. O webhook recebe `{ "external_id": "...", "status": "pending|approved|failed|cancelled" }` e exige `x-webhook-secret`. Em ambiente sandbox, configure o provedor para encaminhar esses eventos a `POST /webhooks/juntos`.

## Funcionalidades

- Criar uma cobrança com valor, descrição, e-mail do cliente e método (`pix`, `card` ou `boleto`).
- Exibir histórico do mais recente para o mais antigo.
- Consultar o status de uma cobrança com atualização periódica.
- Atualizar status por webhook autenticado.
- Feedback de carregamento e erros, persistência SQLite e respostas JSON consistentes.

## Uso de IA

A IA foi utilizada como apoio para estruturar o esqueleto, implementar camadas iniciais e testes. Revise e adapte o contrato do gateway à documentação oficial e valide as configurações antes de qualquer uso além do sandbox.

## Estrutura de arquivos

| Arquivo | Finalidade |
| --- | --- |
| `.env.example` | Nomes de configuração e placeholders sem credenciais. |
| `.gitignore` | Exclui segredos, dependências, bancos e artefatos locais. |
| `docker-compose.yml` | Inicia backend e frontend com persistência do SQLite. |
| `backend/Dockerfile` | Instala dependências e inicia a API Node.js. |
| `backend/.dockerignore` | Exclui dependências e arquivos locais da imagem da API. |
| `backend/package.json` | Scripts e dependências da API e dos testes. |
| `backend/package-lock.json` | Versões resolvidas das dependências do backend. |
| `backend/src/app.js` | Cria o Express e registra rotas e tratamento global de erros. |
| `backend/src/server.js` | Carrega variáveis, inicializa o banco e inicia o servidor. |
| `backend/src/routes/payments.js` | Define endpoints de criação e consulta de pagamentos. |
| `backend/src/routes/webhooks.js` | Define endpoint de webhook autenticado. |
| `backend/src/services/paymentService.js` | Coordena gateway e persistência das cobranças. |
| `backend/src/gateways/PaymentGateway.js` | Contrato base do gateway de pagamentos. |
| `backend/src/gateways/JuntosGateway.js` | Adaptador HTTP do gateway Juntos. |
| `backend/src/schemas/paymentSchemas.js` | Validação Zod de entradas HTTP. |
| `backend/src/db/database.js` | Inicializa SQLite e cria a tabela `payments`. |
| `backend/src/middleware/errorHandler.js` | Converte erros em respostas JSON sem dados sensíveis. |
| `backend/tests/payments.test.js` | Testes de criação, consulta e validação da API. |
| `frontend/Dockerfile` | Compila o Vite e serve os arquivos via nginx. |
| `frontend/.dockerignore` | Exclui dependências e builds locais da imagem web. |
| `frontend/nginx.conf` | Serve o frontend e encaminha `/api` ao backend. |
| `frontend/package.json` | Scripts e dependências React/Vite. |
| `frontend/package-lock.json` | Versões resolvidas das dependências do frontend. |
| `frontend/index.html` | Documento de entrada do Vite. |
| `frontend/vite.config.js` | Configura o servidor local e proxy da API. |
| `frontend/src/main.jsx` | Monta a aplicação React. |
| `frontend/src/App.jsx` | Formulário, histórico e consulta periódica do status. |
| `frontend/src/styles.css` | Estilos responsivos do frontend. |
