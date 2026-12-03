# Projeto de Banco de Dados — Frontend

Interface web para gestão de repertórios musicais. Consome a API REST do projeto ([projeto-bd-backend](https://github.com/GabrielBraucks/projeto-bd-backend)) e permite montar repertórios por data, escalar músicos com seus instrumentos e consultar links, cifras e letras de cada música.

> **Para rodar o sistema completo (backend + frontend) localmente, siga o guia [COMO-RODAR.md](COMO-RODAR.md).**

## Stack

- **Angular 19**, com componentes standalone e signals
- **Reactive Forms**, para formulários e validação
- **HttpClient** com interceptor funcional, para enviar o JWT e tratar erros
- **RxJS**
- **TypeScript 5.6** em modo `strict`

Não há biblioteca de UI: o estilo é CSS próprio (global em `src/styles.css` e por componente).

## Funcionalidades

| Área | O que faz | Quem acessa |
| --- | --- | --- |
| **Login** | Entrar no sistema. No primeiro acesso, quando ainda não há usuários, cria a conta de administrador. | Público |
| **Repertórios** | Listar com filtros (período, descrição, status) e paginação. Criar, editar, arquivar e reativar. | Leitura: todos. Edição: ADMIN |
| **Detalhe do repertório** | Adicionar e remover músicas, reordenar, definir o tom de execução e escalar músicos com o instrumento. Ao clicar numa música, abre seus links e cifras para consulta no ensaio. | Leitura: todos. Edição: ADMIN |
| **Músicas** | Acervo com filtros (título, autor, tom, status). Cadastro de músicas, links e anexos de texto (cifras e letras). | Leitura: todos. Edição: ADMIN |
| **Cadastros** | Abas de músicos (com os instrumentos que tocam), instrumentos e usuários (perfil e status). | Músicos e instrumentos: todos. Usuários: só ADMIN |
| **Conta** | Alterar a própria senha e sair. | Usuário logado |

Erros retornados pela API aparecem num banner no topo da página, com os detalhes de validação por campo. Se a API responder `401`, a sessão é encerrada e o usuário volta para o login.

## Estrutura do Projeto

Cada componente tem o template (`.html`) e, quando precisa, o estilo (`.css`) em arquivos separados do `.ts`.

```text
src/
├── app/
│   ├── core/
│   │   ├── guards/          # authGuard, guestGuard e adminGuard
│   │   ├── interceptors/    # Envia o JWT e trata erros HTTP
│   │   ├── layout/          # Layout principal (menu, alterar senha, sair)
│   │   └── services/        # Um serviço por recurso da API + banner de erros
│   ├── features/
│   │   ├── auth/            # Login e configuração inicial
│   │   ├── cadastros/       # Músicos, instrumentos e usuários
│   │   ├── repertoires/     # Lista e detalhe de repertórios
│   │   └── songs/           # Acervo de músicas, links e anexos
│   ├── shared/
│   │   ├── components/      # Banner de erro e paginação
│   │   └── models/          # Interfaces das respostas e payloads da API
│   ├── app.component.*      # Componente raiz
│   ├── app.config.ts        # Providers (router, HttpClient, interceptor)
│   └── app.routes.ts        # Rotas, com lazy loading por página
├── environments/
│   └── environment.ts       # URL da API
├── index.html
├── main.ts
└── styles.css               # Estilos globais
```

## Pré-requisitos

- **Node.js** 22+ (o frontend aceita 18.19+, mas o backend exige 22)
- **npm**
- **Backend em execução**: por padrão, o frontend espera a API em `http://localhost:3000/api/v1`

## Instalação e Execução

1. Suba o backend seguindo o README do [projeto-bd-backend](https://github.com/GabrielBraucks/projeto-bd-backend).

2. Instale as dependências do frontend:

```bash
npm install
```

3. Inicie o servidor de desenvolvimento:

```bash
npm start
```

4. Acesse **http://localhost:4200**.

No primeiro acesso, a tela de login mostra o formulário de configuração inicial para criar o administrador. Depois disso, novos usuários são criados pelo ADMIN em **Cadastros → Usuários**.

### Scripts

| Comando | Descrição |
| --- | --- |
| `npm start` | Servidor de desenvolvimento com recarga automática (`ng serve`) |
| `npm run build` | Build de desenvolvimento em `dist/repertorio-frontend` |
| `npx ng build --configuration production` | Build otimizado para produção |
| `npm run watch` | Recompila a cada alteração, sem servidor |

## Configuração da API

A URL da API fica em `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api/v1',
};
```

Se o backend rodar em outro host ou porta, altere `apiUrl`. O backend precisa liberar a origem do frontend no CORS (variável `CORS_ORIGIN` do `.env` dele).

## Autenticação

- O token JWT e os dados do usuário ficam no `localStorage` (chaves `repertorio_jwt_token` e `repertorio_auth_user`).
- O `authInterceptor` adiciona o cabeçalho `Authorization: Bearer <token>` em todas as requisições.
- Os guards protegem as rotas:
  - `authGuard`: exige login.
  - `guestGuard`: impede que um usuário logado volte ao login.
  - `adminGuard`: libera `/cadastros/usuarios` só para ADMIN.
- Botões de criação e edição só aparecem para ADMIN. A API também valida as permissões, então a interface não é a única barreira.

## Rotas

| Rota | Página |
| --- | --- |
| `/login` | Login / configuração inicial |
| `/repertoires` | Lista de repertórios (página inicial) |
| `/repertoires/:id` | Detalhe do repertório |
| `/songs` | Acervo de músicas |
| `/cadastros` | Músicos e instrumentos |
| `/cadastros/usuarios` | Gestão de usuários (ADMIN) |

Qualquer rota desconhecida redireciona para `/repertoires`.
