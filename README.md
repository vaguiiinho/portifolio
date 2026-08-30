# Portfólio — Vagner Rodrigues

Portfólio profissional desenvolvido para apresentar minha experiência, stack, projetos e trajetória como **Desenvolvedor Full Stack**, reunindo aplicações de Backend, Frontend, Arquitetura de Software, Cloud e DevOps.

A aplicação foi construída como um projeto Full Stack, utilizando **Next.js, NestJS, TypeScript, PostgreSQL, Prisma e Docker**.

🌐 **Aplicação online:**  
https://portifolio.kangaroo-tech.net/

---

## 🚀 Tecnologias

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend

- Node.js
- NestJS
- TypeScript
- Prisma ORM

### Banco de dados

- PostgreSQL

### Infraestrutura

- Docker
- Docker Compose
- Linux

---

## 📌 Sobre o projeto

Este projeto não é apenas uma página estática de apresentação.

O portfólio foi desenvolvido como uma aplicação Full Stack para centralizar informações profissionais e apresentar projetos de forma organizada.

Entre os conteúdos disponíveis estão:

- apresentação profissional;
- stack de tecnologias;
- experiência;
- projetos;
- arquitetura e backend;
- infraestrutura e DevOps;
- links para GitHub e LinkedIn;
- formas de contato.

---

## 🏗️ Arquitetura

O projeto é dividido principalmente em duas aplicações:

```text
portifolio/
├── frontend/
│   └── Next.js
│
├── backend/
│   └── NestJS + Prisma
│
└── ...
```

### Frontend

Responsável pela interface e experiência do usuário.

Desenvolvido com:

- Next.js;
- React;
- TypeScript;
- componentes reutilizáveis;
- layout responsivo;
- otimizações de experiência e apresentação.

### Backend

Responsável pelas funcionalidades server-side e persistência.

Desenvolvido com:

- NestJS;
- TypeScript;
- Prisma ORM;
- PostgreSQL;
- validação de dados;
- testes automatizados.

---

## 🔄 Fluxo da aplicação

```text
Usuário
   ↓
Next.js
   ↓
NestJS API
   ↓
Prisma
   ↓
PostgreSQL
```

Essa separação permite manter frontend e backend independentes e facilita a evolução da aplicação.

---

## ⭐ Projetos apresentados

O portfólio reúne projetos que demonstram conhecimentos em diferentes áreas da engenharia de software.

### 🤖 Catálogo com Busca Semântica

Aplicação Full Stack com busca semântica e arquitetura preparada para IA.

**Tecnologias:**

- Next.js
- NestJS
- PostgreSQL
- pgvector
- LangChain
- Groq
- Docker

Repositório:  
https://github.com/vaguiiinho/product-catalog-search-ia

---

### 🛒 Store

Aplicação de e-commerce Full Stack com catálogo, estoque, carrinho, pedidos e pagamentos.

**Tecnologias:**

- Next.js
- NestJS
- PostgreSQL
- Prisma
- TypeScript

Repositório:  
https://github.com/vaguiiinho/store

---

### 📊 Dashboard Order

Aplicação Full Stack para gerenciamento de ordens, desenvolvida com foco em organização de código e arquitetura.

**Tecnologias:**

- NestJS
- Next.js
- TypeScript
- Prisma
- MySQL
- Docker
- Clean Architecture

Repositório:  
https://github.com/vaguiiinho/dashboard-order

---

## 🧠 Conceitos aplicados

Além das tecnologias utilizadas diretamente no projeto, meu portfólio apresenta projetos envolvendo:

- APIs REST;
- Clean Architecture;
- Domain-Driven Design (DDD);
- SOLID;
- microsserviços;
- sistemas distribuídos;
- autenticação;
- bancos de dados relacionais;
- mensageria;
- containers;
- Infrastructure as Code;
- CI/CD;
- Cloud;
- Inteligência Artificial;
- RAG;
- busca vetorial.

---

## ▶️ Como executar

### Pré-requisitos

Tenha instalado:

- Node.js
- npm
- PostgreSQL
- Docker (opcional)

---

## Frontend

Entre no diretório:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Execute em desenvolvimento:

```bash
npm run dev
```

---

## Backend

Suba somente o PostgreSQL local (o projeto Compose e o container possuem nomes
próprios para não substituir os serviços de produção):

```bash
docker compose up -d
```

Por padrão o banco usa a porta `5432`. Se a produção também estiver ativa na
mesma máquina, use `POSTGRES_PORT=5433 docker compose up -d` e ajuste a porta da
`DATABASE_URL` do backend para `5433`.

Entre no diretório:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

Configure as variáveis de ambiente necessárias.

Exemplo:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/portifolio"
```

Gere o Prisma Client:

```bash
npx prisma generate
```

Execute a aplicação:

```bash
npm run start:dev
```

---

## 🧪 Testes

O backend possui estrutura para testes utilizando Jest.

Execute:

```bash
npm test
```

Para visualizar cobertura:

```bash
npm run test:cov
```

Para testes E2E:

```bash
npm run test:e2e
```

---

## 🔍 Qualidade de código

### Frontend

```bash
npm run lint
```

### Backend

```bash
npm run lint
```

---

## 🌐 Deploy

A versão pública do portfólio está disponível em:

https://portifolio.kangaroo-tech.net/

A aplicação foi estruturada separando frontend, backend e persistência, permitindo evolução independente dos componentes.

---

## 🎯 Objetivo

Este portfólio tem como objetivo apresentar não apenas as tecnologias que utilizo, mas principalmente minha capacidade de trabalhar com diferentes partes de uma solução:

```text
Frontend
   +
Backend
   +
Banco de Dados
   +
Arquitetura
   +
Infraestrutura
   +
DevOps
```

Minha experiência com infraestrutura e redes complementa o desenvolvimento de software, permitindo analisar uma aplicação desde o código até sua implantação e operação.

---

## 🚧 Status

Projeto em evolução contínua.

Novos projetos, tecnologias e melhorias são adicionados conforme avanço nos estudos e no desenvolvimento de novas soluções.

---

## 👨‍💻 Autor

**Vagner Rodrigues**

Full Stack Developer | Backend | Arquitetura de Software

🌐 Portfólio  
https://portfolio.kangaroo-tech.net/

💻 GitHub  
https://github.com/vaguiiinho

💼 LinkedIn  
https://www.linkedin.com/in/vagner-silv4

---

⭐ Confira também os outros repositórios para conhecer mais projetos de Backend, Full Stack, Arquitetura e DevOps.
