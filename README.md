# Toolshop

Consola de operações e catálogo público para o projeto [Practice Software Testing](https://practicesoftwaretesting.com). A interface está em português de Portugal e os dados são lidos em tempo real da API pública v5.

## Funcionalidades

- Catálogo público com pesquisa, filtros, ordenação e fichas de produto.
- Autenticação com login, registo e recuperação de palavra-passe.
- Consola de operações com dashboard, gestão de produtos e especificações, utilizadores e perfil.
- Tema claro e escuro, com uma identidade visual azul e tipografia própria.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Material UI 7, TanStack Query/Table, Redux Toolkit e Zod. Testes com Jest e Playwright; componentes isolados em Storybook.

## Requisitos

- Node.js 20.9 ou superior
- npm
- Ligação à internet (a API é pública e externa)

## Como correr

```bash
npm install
cp .env.example .env.local   # opcional; existem valores por omissão
npm run dev
```

A aplicação fica disponível em [http://localhost:3000](http://localhost:3000).

As variáveis de ambiente são opcionais: sem `.env.local`, a aplicação usa a API pública e o host de imagens por omissão.

## Credenciais de demonstração

| Perfil        | E-mail                                 | Palavra-passe |
| ------------- | -------------------------------------- | ------------- |
| Administrador | `admin@practicesoftwaretesting.com`    | `welcome01`   |
| Cliente       | `customer@practicesoftwaretesting.com` | `welcome01`   |

## Scripts

| Comando             | Descrição                            |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Servidor de desenvolvimento          |
| `npm run build`     | Build de produção                    |
| `npm start`         | Servir a build de produção           |
| `npm run lint`      | Análise com ESLint                   |
| `npm run typecheck` | Verificação de tipos com TypeScript  |
| `npm test`          | Testes unitários com Jest            |
| `npm run e2e`       | Testes end-to-end com Playwright     |
| `npm run storybook` | Storybook em `http://localhost:6006` |

## Estrutura

```text
src/
  app/         rotas, layouts e route handlers (App Router)
  components/  componentes partilhados e de layout
  features/    auth, catálogo, produtos e utilizadores
  lib/         API, sessão, formatação e utilitários
  store/       estado global com Redux Toolkit
  theme/       tokens, overrides MUI e gestão de tema
  types/       tipos de domínio
```
