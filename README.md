# DeskCorp — Front-end

Interface web do **DeskCorp**, um sistema de controle de chamados de TI desenvolvido com Next.js. A aplicação permite o gerenciamento completo de chamados, organização por categorias e autenticação de usuários integrada a uma API REST em Express e PostgreSQL.

## Acesso à aplicação

O sistema já está disponível online e pronto para uso:

👉 **[Acessar o DeskCorp](https://desk-corp-front-end.vercel.app/)**

## Funcionalidades

- **Autenticação de usuários:** cadastro, login e encerramento de sessão.
- **Gerenciamento de chamados (CRUD):** listagem, visualização de detalhes, criação, edição e exclusão de chamados.
- **Classificação e acompanhamento:** exibição de prioridade (baixa, média e alta), status e categoria de cada chamado.
- **Categorias:** página dedicada para visualização das categorias disponíveis.
- **Validação de formulários:** limite e validação de caracteres no título (5 a 100 caracteres) e na descrição (5 a 255 caracteres).
- **Interface responsiva:** layout adaptado para uso em computador e celular.

## Tecnologias utilizadas

- [Next.js](https://nextjs.org/) (App Router)
- [React](https://react.dev/)
- JavaScript
- CSS Modules e variáveis CSS globais
- Deploy na [Vercel](https://vercel.com/)

## Estrutura principal

```text
├── app/
│   ├── cadastro/          # Tela de cadastro de usuário
│   ├── categorias/        # Listagem de categorias
│   ├── chamados/
│   │   ├── novo/          # Formulário de criação de chamado
│   │   └── [id]/          # Detalhes e edição de chamado
│   ├── login/             # Tela de login
│   ├── globals.css        # Estilos e variáveis globais
│   ├── layout.js          # Layout base com cabeçalho
│   └── page.js            # Página inicial com lista de chamados
├── components/            # Componentes reutilizáveis (Cabeçalho, Cards, Formulários, Mensagens)
├── dados/                 # Funções auxiliares de formatação e rótulos
└── lib/                   # Comunicação com a API e controle de sessão
```