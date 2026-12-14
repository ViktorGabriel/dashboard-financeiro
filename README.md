# 📊 Dashboard Financeiro - Fullstack Application

[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Recharts](https://img.shields.io/badge/Recharts-Analytics-22b5bf?style=for-the-badge)](https://recharts.org/)
[![Node.js](https://img.shields.io/badge/Node.js-v20+-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-v5.9+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-v5.2+-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-v7.9+-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![JWT](https://img.shields.io/badge/JWT-Authentication-black?style=for-the-badge&logo=json-web-tokens)](https://jwt.io/)
[![Vitest](https://img.shields.io/badge/Vitest-Testing-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

Uma aplicação **Fullstack moderna e de alto padrão para gestão e inteligência financeira pessoal e empresarial**. O projeto combina uma interface com estética **Fintech Minimalista Premium** (inspirada em plataformas como *Stripe*, *Linear* e *Mercury*) com uma **API RESTful robusta** em Node.js construída sob os princípios de **Clean Architecture**, autenticação JWT, persistência com **Prisma ORM**, banco **SQLite** e gráficos interativos com **Recharts**.

---

## 📸 Demonstração Visual (Light & Dark Mode)

<div align="center">

### 🌟 Dashboard Principal — Modo Escuro (Dark Mode)
![Dashboard Dark Mode](docs/screenshots/dashboard-dark.png)

<br />

### ☀️ Dashboard Principal — Modo Claro (Light Mode)
![Dashboard Light Mode](docs/screenshots/dashboard-light.png)

<br />

### 🔐 Autenticação & Cadastro (Modo Escuro & Modo Claro)

<p align="center">
  <b>Login (Dark Mode)</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <b>Login (Light Mode)</b>
  <br />
  <img src="docs/screenshots/login-dark.png" alt="Login Dark Mode" width="48%" />
  &nbsp;
  <img src="docs/screenshots/login-light.png" alt="Login Light Mode" width="48%" />
</p>

<p align="center">
  <b>Cadastro (Dark Mode)</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <b>Cadastro (Light Mode)</b>
  <br />
  <img src="docs/screenshots/register-dark.png" alt="Cadastro Dark Mode" width="48%" />
  &nbsp;
  <img src="docs/screenshots/register-light.png" alt="Cadastro Light Mode" width="48%" />
</p>

</div>

---



## ✨ Principais Funcionalidades

### 💻 Frontend (React 19 + Vite + Tailwind CSS v4)
- **🎨 Design System Fintech Premium**:
  - **Elemento de Assinatura (*Signature Hero Card*)**: Card de saldo total em degradê escuro luminoso (`slate-900`/`indigo-950`), luz ambiente e números de alto contraste.
  - **Tipografia Moderna**: Família tipográfica **Plus Jakarta Sans** com suporte estrito a números tabulares (`tabular-nums`) para perfeito alinhamento contábil.
  - **Cabeçalho com Glassmorphism**: Barra superior translúcida com `backdrop-blur`, branding com gradiente índigo-violeta e indicador de usuário ativo em tempo real.
- **📊 Analytics & Gráficos Interativos**:
  - **Fluxo de Caixa Mensal (BarChart)**: Comparativo mês a mês de receitas vs despesas com cantos arredondados e *Custom Dark Tooltips*.
  - **Distribuição por Categorias (DonutChart)**: Percentual de saídas com paleta balanceada e legendas com cálculo percentual dinâmico.
- **💳 Tabela de Histórico de Transações**:
  - Filtros combináveis por **Tipo**, **Categoria**, **Período** (data inicial/final) e **busca textual** (ignora acentos e maiúsculas).
  - Rodapé com contagem e totais (receitas, despesas e saldo) do recorte filtrado.
- **📤 Exportação de Dados (CSV e JSON)**:
  - Exporta exatamente as transações visíveis, respeitando os filtros ativos.
  - **CSV** pronto para Excel/LibreOffice em pt-BR: delimitador `;`, vírgula decimal, BOM UTF-8, CRLF, despesas com valor negativo e proteção contra *CSV injection*.
  - **JSON** estruturado com metadados (`exportedAt`, filtros aplicados), totais e valores em centavos e em reais.
- **🎯 Simulador de Metas Financeiras**:
  - Calcula em quantos meses a meta é atingida com **juros compostos** (taxa anual convertida em mensal equivalente) e aportes mensais.
  - Pré-preenchido com o **saldo atual** e a **economia média mensal** reais do usuário (atualizados até o usuário editar os campos).
  - Informa a data prevista, total aportado, rendimentos e, dado um **prazo desejado**, o **aporte mensal necessário**.
  - Gráfico de projeção do patrimônio com linha de referência da meta.
- **➕ Modal de Nova Transação**:
  - Diálogo acessível (`<dialog>`, fecha com Esc), seletor segmentado Receita/Despesa e sugestão de categorias existentes.
  - Aceita valores no formato brasileiro (`1.234,56`) ou internacional (`1,234.56`), convertidos para centavos sem ponto flutuante.
- **🔐 Autenticação Completa**: Telas de Login e Cadastro com validação, persistência do token JWT no `localStorage` e logout automático quando o token expira (HTTP 401).
- **♿ Acessibilidade**: Labels associados a todos os campos, elementos semânticos (`<dialog>`, `<progress>`, `<figure>`, `<search>`) e descrição textual dos gráficos para leitores de tela.

### ⚙️ Backend (Node.js + Express + Prisma)
- **🛡️ Segurança e Multi-usuário**: Hash seguro de senhas com **Bcryptjs**, autenticação stateless com **JWT** e isolamento estrito de dados por `userId`.
- **🗄️ Persistência Relacional**: Modelagem e migrações relacionais com **Prisma ORM** e adapter de alto desempenho **better-sqlite3**.
- **🎯 Regras de Negócio Isoladas**: Cálculos financeiros puros, validação de entrada e casos de uso desacoplados da camada HTTP (`createApp()` com injeção de dependências).
- **✅ Validação e Erros Consistentes**: Corpo e query string validados; respostas `400`/`401`/`404`/`409` com mensagem clara e `500` genérico (sem vazar detalhes internos).
- **🌐 CORS Configurável**: Origens permitidas via variável `CORS_ORIGIN`.
- **🧪 Testes Unitários e de Integração**: Cálculos, validação, autenticação, API HTTP completa (Supertest) e repositórios Prisma contra um banco SQLite real migrado.

---

## 🚀 Tecnologias Utilizadas

### Frontend
- **[React 19](https://react.dev/)**: Biblioteca componentizada para interface de usuário reativa.
- **[Vite](https://vitejs.dev/)**: Bundler moderno e ambiente de desenvolvimento ultrarrápido.
- **[Tailwind CSS (v4)](https://tailwindcss.com/)**: Framework utilitário de alta performance.
- **[Recharts](https://recharts.org/)**: Visualização de dados declarativa e customizada.
- **[Lucide React](https://lucide.dev/)**: Ícones vetoriais elegantes e consistentes.
- **[Axios](https://axios-http.com/)**: Cliente HTTP com interceptors automáticos de Bearer Token.
- **[Vitest](https://vitest.dev/)** + **[Testing Library](https://testing-library.com/)**: Testes de componentes e integração em jsdom.

### Backend
- **[Node.js](https://nodejs.org/)** & **[TypeScript](https://www.typescriptlang.org/)**: Runtime e tipagem estática ponta a ponta.
- **[Express](https://expressjs.com/)**: Framework web para roteamento e middlewares.
- **[Prisma ORM](https://www.prisma.io/)**: Mapeamento objeto-relacional tipado e migrações.
- **[SQLite](https://www.sqlite.org/) & [Better-SQLite3](https://github.com/WiseLibs/better-sqlite3)**: Banco de dados relacional leve e performático.
- **[Bcryptjs](https://github.com/dcodeIO/bcrypt.js)**: Criptografia e hashing seguro de senhas.
- **[JSON Web Tokens (JWT)](https://jwt.io/)**: Emissão e validação de tokens de acesso.
- **[CORS](https://github.com/expressjs/cors)**: Middleware para Cross-Origin Resource Sharing.
- **[Vitest](https://vitest.dev/)** & **[Supertest](https://github.com/ladjs/supertest)**: Testes unitários e de integração HTTP.
- **[Oxlint](https://oxc.rs/)**: Lint rápido com `no-explicit-any` como erro.

---

## 📋 Pré-requisitos

Certifique-se de ter instalado em sua máquina:

- **[Node.js](https://nodejs.org/)** (`v20.x` ou superior, recomendado `v22.x` LTS)
- **[npm](https://www.npmjs.com/)** ou **[pnpm](https://pnpm.io/)** / **[yarn](https://yarnpkg.com/)**
- **[Git](https://git-scm.com/)**

---

## 🔧 Instalação e Execução

### 1. Clonar o repositório

```bash
git clone https://github.com/ViktorGabriel/dashboard-financeiro.git
cd dashboard-financeiro
```

---

### 2. Configurar e Iniciar o Backend

#### a) Instalar as dependências do backend:
```bash
npm install
```

#### b) Configurar as variáveis de ambiente:
Crie um arquivo `.env` na raiz do projeto:
```bash
cp .env.example .env
```

| Variável | Obrigatória | Descrição |
|---|---|---|
| `PORT` | não (padrão `3000`) | Porta HTTP da API |
| `DATABASE_URL` | não (padrão `file:./dev.db`) | Caminho do banco SQLite |
| `JWT_SECRET` | **sim em produção** | Segredo de assinatura dos tokens. Sem ele, a API se recusa a iniciar com `NODE_ENV=production` |
| `CORS_ORIGIN` | não (padrão `*`) | Origens permitidas, separadas por vírgula (ex.: `http://localhost:5173`) |

#### c) Executar as migrações do banco de dados:
```bash
npx prisma migrate dev
```

#### d) Iniciar o servidor backend:
```bash
# Modo desenvolvimento com hot-reload:
npm run dev

# Build e execução de produção:
npm run build
npm start
```
> O backend iniciará em: `http://localhost:3000`

---

### 3. Configurar e Iniciar o Frontend

Abra um **novo terminal** na pasta do projeto:

```bash
cd frontend
npm install
npm run dev
```
> O frontend iniciará em: `http://localhost:5173`. Para apontar para outra API, defina `VITE_API_URL` (veja `frontend/.env.example`).

---

### 4. Qualidade: lint, testes e build

| Comando | Backend (raiz) | Frontend (`frontend/`) |
|---|---|---|
| Lint (falha com avisos) | `npm run lint` | `npm run lint` |
| Typecheck | `npm run typecheck` | `npm run typecheck` |
| Testes | `npm test` | `npm test` |
| Testes com cobertura | `npm run test:coverage` | `npm run test:coverage` |
| Build de produção | `npm run build` | `npm run build` |
| Tudo (lint + types + testes) | `npm run check` | `npm run check` |

O pipeline de CI (`.github/workflows/ci.yml`) executa todas essas etapas para os dois projetos.

**O que é testado:**
- **Backend** — cálculos financeiros (resumo, fluxo de caixa, distribuição por categoria), validação de entrada, filtros (tipo, categoria, período inclusivo), autenticação/JWT, configuração, API HTTP ponta a ponta com isolamento entre usuários, e repositórios Prisma num SQLite real com as migrações do projeto.
- **Frontend** — parsing de moeda, filtros, exportação CSV/JSON, fórmulas do simulador (validadas contra a fórmula do valor futuro), serviços e interceptors HTTP, hook de dados, renderização de todos os componentes e fluxos completos (cadastro → dashboard → nova transação → logout) contra um backend simulado.

---

## 📁 Estrutura do Projeto

```text
dashboard-financeiro/
├── .github/workflows/ci.yml            # Lint, typecheck, testes e build (API e frontend)
├── docs/screenshots/                   # Capturas de tela
├── prisma/
│   ├── migrations/                     # Histórico de migrações SQL do banco
│   └── schema.prisma                   # Modelos de dados (User, Transaction)
│
├── src/                                # BACKEND (API Express)
│   ├── config/env.ts                   # Leitura e validação das variáveis de ambiente
│   ├── domain/
│   │   ├── analytics.ts                # Contratos de CashFlowPoint e CategoryBreakdown
│   │   ├── errors.ts                   # AppError, ValidationError, UnauthorizedError, ConflictError
│   │   ├── financial-calculations.ts   # Cálculos puros: resumo, fluxo de caixa e categorias
│   │   ├── transaction.ts              # Entidade Transaction e DTOs
│   │   ├── user.ts                     # Entidade User e DTOs de autenticação
│   │   └── validation.ts               # Validação de corpo e filtros de query string
│   ├── http/app.ts                     # createApp(): rotas, middlewares e injeção de dependências
│   ├── lib/prisma.ts                   # Fábrica do PrismaClient (adapter better-sqlite3)
│   ├── middlewares/
│   │   ├── ensure-authenticated.ts     # Validação do Bearer JWT e injeção de req.userId
│   │   └── error-handler.ts            # Tratamento centralizado de erros e 404
│   ├── repositories/                   # Interfaces + implementações Prisma e em memória
│   ├── use-cases/                      # Casos de uso (criar/listar transações, resumo, analytics, auth)
│   ├── tests/
│   │   ├── unit/                       # Cálculos, validação, auth, config, repositório em memória
│   │   └── integration/                # API HTTP (Supertest) e repositórios Prisma com SQLite real
│   └── server.ts                       # Composição: config + Prisma + createApp().listen()
│
├── frontend/                           # FRONTEND (React SPA + Vite)
│   └── src/
│       ├── components/
│       │   ├── ui/                     # Panel, TextField, Alert, EmptyState, ThemeToggle, ChartTooltip
│       │   ├── SummaryCards.tsx        # Signature Hero Card e cards de receitas/despesas
│       │   ├── CashFlowChart.tsx       # Gráfico de barras do fluxo de caixa
│       │   ├── CategoryPieChart.tsx    # Donut de despesas por categoria
│       │   ├── GoalSimulator.tsx       # Simulador de metas financeiras
│       │   ├── TransactionsPanel.tsx   # Orquestra filtros, exportação e tabela
│       │   ├── TransactionFiltersBar.tsx
│       │   ├── TransactionTable.tsx
│       │   ├── ExportMenu.tsx          # Botões de exportação CSV/JSON
│       │   ├── NewTransactionModal.tsx
│       │   ├── AuthLayout.tsx          # Layout compartilhado de Login/Cadastro
│       │   └── Header.tsx
│       ├── contexts/                   # AuthProvider e ThemeProvider
│       ├── hooks/                      # useAuth, useTheme, useDashboardData
│       ├── pages/                      # Dashboard, Login, Register
│       ├── services/                   # api (axios + interceptors), session, authService, financeService
│       ├── types/                      # Tipos compartilhados (finance, auth)
│       ├── utils/                      # formatters, currency, transactionFilters, exportData, goalSimulator
│       ├── test/                       # Setup do Vitest e utilitários de teste
│       └── App.tsx
│
├── package.json
├── tsconfig.json
└── README.md
```

---

## 📖 Documentação da API REST

> 💡 **Nota sobre valores:** Todos os valores monetários (`amount`, `incomes`, `expenses`, `balance`, `total`) são trafegados e salvos em **centavos** (ex: R$ 250,00 = `25000`) para garantir precisão decimal exata.

> ⚠️ **Erros:** todas as respostas de erro têm o formato `{ "message": "..." }`. Status usados: `400` (validação ou JSON malformado), `401` (token ausente/inválido ou credenciais inválidas), `404` (rota inexistente), `409` (e-mail já cadastrado) e `500` (erro interno, sem detalhes).

#### `GET /health`
Verificação de disponibilidade (pública). Resposta: `{ "status": "ok" }`.

### 🔐 1. Autenticação (Rotas Públicas)

#### `POST /auth/register`
Cadastra um novo usuário no sistema. Regras: nome obrigatório (até 80 caracteres), e-mail válido (normalizado para minúsculas) e senha com no mínimo 6 caracteres.

**Request Body:**
```json
{
  "name": "Viktor Gabriel",
  "email": "viktor@example.com",
  "password": "senhaSegura123"
}
```

**Response (201 Created):**
```json
{
  "id": "c8a4d715-e01c-4b95-a226-5b4c1074a3f1",
  "name": "Viktor Gabriel",
  "email": "viktor@example.com",
  "createdAt": "2026-08-20T13:00:00.000Z"
}
```

---

#### `POST /auth/login`
Autentica o usuário e retorna o token JWT de acesso.

**Request Body:**
```json
{
  "email": "viktor@example.com",
  "password": "senhaSegura123"
}
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "c8a4d715-e01c-4b95-a226-5b4c1074a3f1",
    "name": "Viktor Gabriel",
    "email": "viktor@example.com",
    "createdAt": "2026-08-20T13:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 💳 2. Transações (Requer Header `Authorization: Bearer <TOKEN>`)

#### `POST /transactions`
Cadastra uma nova transação para o usuário logado. Regras: `description` obrigatória (até 120 caracteres), `amount` inteiro positivo em centavos, `type` igual a `INCOME` ou `EXPENSE` e `category` opcional (padrão `Geral`, até 40 caracteres). O usuário é sempre o do token: um `userId` no corpo é ignorado.

**Request Body:**
```json
{
  "description": "Salário Mensal",
  "amount": 500000,
  "type": "INCOME",
  "category": "Salário"
}
```

**Response (201 Created):**
```json
{
  "id": "e8d64192-8022-4217-a068-07e155bcbf1e",
  "title": "Salário Mensal",
  "amount": 500000,
  "type": "INCOME",
  "category": "Salário",
  "userId": "c8a4d715-e01c-4b95-a226-5b4c1074a3f1",
  "createdAt": "2026-08-20T13:05:00.000Z"
}
```

---

#### `GET /transactions`
Lista as transações do usuário logado com suporte a filtros via query params:
- `?type=INCOME` ou `?type=EXPENSE`
- `?category=Alimentação`
- `?startDate=2026-08-01`
- `?endDate=2026-08-31` (datas sem horário cobrem o **dia inteiro**, em UTC)

Os resultados vêm ordenados da transação mais recente para a mais antiga. Os mesmos filtros são aceitos por `GET /summary`, `GET /dashboard/cash-flow` e `GET /dashboard/categories`. Filtros inválidos (tipo desconhecido, data inválida ou intervalo invertido) retornam `400`.

**Exemplo de Requisição:**
```http
GET /transactions?type=EXPENSE&category=Supermercado
Authorization: Bearer <TOKEN>
```

**Response (200 OK):**
```json
[
  {
    "id": "006341a7-743d-48c0-a178-a2ae8c275996",
    "title": "Compras do Mês",
    "amount": 85000,
    "type": "EXPENSE",
    "category": "Supermercado",
    "userId": "c8a4d715-e01c-4b95-a226-5b4c1074a3f1",
    "createdAt": "2026-08-20T14:10:00.000Z"
  }
]
```

---

#### `GET /summary`
Retorna os totais consolidados de receitas, despesas e saldo do usuário.

**Response (200 OK):**
```json
{
  "incomes": 500000,
  "expenses": 85000,
  "balance": 415000
}
```

---

### 📈 3. Dashboard e Analytics (Requer Header `Authorization: Bearer <TOKEN>`)

#### `GET /dashboard/cash-flow`
Retorna dados agregados mês a mês para o gráfico de fluxo de caixa.

**Response (200 OK):**
```json
[
  {
    "period": "2026-07",
    "incomes": 480000,
    "expenses": 120000,
    "balance": 360000
  },
  {
    "period": "2026-08",
    "incomes": 500000,
    "expenses": 85000,
    "balance": 415000
  }
]
```

---

#### `GET /dashboard/categories`
Retorna a distribuição percentual de despesas por categoria, ordenada do maior gasto para o menor.

**Response (200 OK):**
```json
[
  {
    "category": "Supermercado",
    "total": 85000,
    "percentage": 56.7
  },
  {
    "category": "Transporte",
    "total": 45000,
    "percentage": 30.0
  },
  {
    "category": "Lazer",
    "total": 20000,
    "percentage": 13.3
  }
]
```

---

## 🤝 Como Contribuir

Contribuições são muito bem-vindas! Siga os passos abaixo:

1. Faça um **Fork** do projeto
2. Crie uma **Branch** para sua funcionalidade ou correção:
   ```bash
   git checkout -b feature/minha-nova-funcionalidade
   ```
3. Faça o commit de suas alterações seguindo o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/):
   ```bash
   git commit -m "feat: adiciona exportacao de relatorio em CSV"
   ```
4. Envie sua branch para o repositório remoto:
   ```bash
   git push origin feature/minha-nova-funcionalidade
   ```
5. Abra um **Pull Request** detalhado

---

## 📄 Licença

Este projeto está sob a licença [ISC](LICENSE).

---

Feito com ☕ e código limpo por [Viktor Gabriel](https://github.com/ViktorGabriel).

