# Loja AG

Loja AG é um SaaS monorepo para pequenos negócios, com frontend Angular e backend FastAPI, desenhado para demonstrar organização profissional, segurança e isolamento total de dados por usuário.

## Visão Geral

O sistema permite que cada usuário:

- crie conta e faça login com JWT
- gerencie seus próprios clientes
- registre vendas vinculadas aos clientes
- visualize métricas no dashboard

A regra central do projeto é simples e rígida: toda consulta no backend filtra por `user_id`. Isso impede vazamento entre contas e deixa o comportamento multiusuário explícito em cada camada de domínio.

## Arquitetura Escolhida

O projeto segue um monorepo com fronteiras bem definidas:

```text
loja-ag/
├── apps/
│   ├── frontend/   Angular
│   └── backend/    FastAPI
├── packages/       preparado para bibliotecas compartilhadas
└── README.md
```

### Frontend

O frontend foi estruturado em arquitetura modular com carregamento preguiçoso por feature:

- `core`: serviços, interceptor, guard e modelos centrais
- `shared`: shell do app e componentes reaproveitáveis
- `features`: `auth`, `clients`, `sales` e `dashboard`

Decisões técnicas principais:

- lazy loading nas rotas para reduzir o custo inicial de carregamento
- `AuthGuard` para proteger a área autenticada
- interceptor HTTP para anexar JWT automaticamente
- serviços dedicados para comunicação HTTP, sem lógica de negócio nos componentes
- Chart.js no dashboard para dar uma camada visual mais próxima de um SaaS real

### Backend

O backend usa uma clean architecture simplificada:

- `routes`: apenas orquestração HTTP
- `services`: regras de negócio e isolamento por usuário
- `models`: ORM com SQLAlchemy
- `schemas`: contratos Pydantic para entrada e saída
- `security`: JWT, hash de senha e autenticação do usuário
- `database`: conexão, sessão e base ORM

Decisões técnicas principais:

- FastAPI com injeção de dependência nativa via `Depends`
- SQLAlchemy para persistência e relacionamento entre entidades
- Pydantic para validação forte de payloads
- bcrypt para hash seguro de senha
- JWT com expiração para autenticação stateless
- tratamento global de erros no app FastAPI

## Estrutura do Monorepo

### Backend

```text
apps/backend/
├── .env.example
├── requirements.txt
└── app/
    ├── main.py
    └── core/
        ├── config.py
        ├── security.py
        ├── database/
        ├── models/
        ├── schemas/
        ├── services/
        ├── routes/
        └── utils/
```

### Frontend

```text
apps/frontend/
├── angular.json
├── package.json
└── src/app/
    ├── core/
    │   ├── guards/
    │   ├── interceptors/
    │   ├── services/
    │   └── models/
    ├── shared/
    └── features/
        ├── auth/
        ├── clients/
        ├── sales/
        └── dashboard/
```

## Como Rodar o Backend

1. Entre na pasta do backend:

```bash
cd apps/backend
```

2. Crie e ative o ambiente virtual.

3. Instale as dependências:

```bash
pip install -r requirements.txt
```

4. Copie `.env.example` para `.env` e preencha a conexão do Supabase.

5. Suba a API:

```bash
uvicorn app.main:app --reload
```

Por padrão, a API sobe em `http://localhost:8000`.

## Como Rodar o Frontend

1. Entre na pasta do frontend:

```bash
cd apps/frontend
```

2. Instale as dependências:

```bash
npm install
```

3. Suba o Angular:

```bash
npm start
```

A interface fica disponível em `http://localhost:4200`.

## Como Configurar o Supabase

1. Crie um projeto no Supabase.
2. Vá em **Project Settings > Database**.
3. Copie a string de conexão PostgreSQL.
4. Coloque a string em `apps/backend/.env` no campo `DATABASE_URL`.
5. Defina também um `SECRET_KEY` forte para assinatura do JWT.

Exemplo de `.env`:

```env
APP_NAME=Loja AG API
API_V1_PREFIX=/api/v1
SECRET_KEY=uma-chave-grande-e-segura
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=120
DATABASE_URL=postgresql+psycopg2://usuario:senha@db.seuprojeto.supabase.co:5432/postgres
CORS_ORIGINS=http://localhost:4200
```

## Decisões Técnicas

- Monorepo para separar claramente frontend e backend sem misturar responsabilidades.
- Angular com lazy loading para manter o projeto escalável mesmo em MVP.
- FastAPI por produtividade, tipagem e documentação automática.
- SQLAlchemy para manter o modelo relacional explícito e portátil.
- Pydantic para validação robusta dos contratos.
- bcrypt e JWT porque são padrões consolidados para autenticação de aplicações web.
- `user_id` obrigatório em clientes e vendas para garantir isolamento total entre contas.

## Melhorias Futuras

- paginação nas listagens de clientes e vendas
- filtros por período e por status de venda
- migrações com Alembic
- testes automatizados no backend e no frontend
- gráficos mais ricos no dashboard
- compartilhamento de tipagens entre apps via `packages/`
- auditoria e trilha de eventos por usuário

## Observação

Este projeto foi desenhado sem Docker, como solicitado. A execução é separada por aplicativo, com dependências e variáveis de ambiente próprias para cada lado da stack.