# Mercado da Bola - E-commerce de Jogadores

Sistema de e-commerce desenvolvido para compra e venda de jogadores de futebol.

## Tecnologias Utilizadas

- **Node.js** - Ambiente de execução JavaScript
- **Express.js** - Framework web
- **Handlebars** - Template engine
- **Express Session** - Gerenciamento de sessões
- **Body Parser** - Parse de requisições HTTP
- **Cookie Parser** - Parse de cookies
- **Better-SQLite3** - Banco de dados SQLite (persistente)

## Funcionalidades

### Vendedor
- Adicionar, editar e remover jogadores
- Gerenciar estoque (abastecimento e retirada)
- Desativar/ativar jogadores
- Criar e gerenciar categorias (incluindo categorias aninhadas)
- Classificar jogadores em múltiplas categorias

### Consumidor
- Navegar por jogadores disponíveis
- Pesquisar jogadores por nome, time ou posição
- Filtrar jogadores por categoria
- Ordenar jogadores por preço
- Ver detalhes dos jogadores
- Adicionar jogadores ao carrinho (com AJAX)
- Remover jogadores do carrinho (com AJAX)
- Atualizar quantidade no carrinho (com AJAX)
- Finalizar compra
- Ver histórico de compras

## Requisitos Técnicos Implementados

1. ✅ Sessões persistentes com cookies (duração de 1 ano)
2. ✅ Formulários HTML para comunicação cliente-servidor
3. ✅ AJAX implementado de forma progressiva (funciona sem JavaScript)
   - Adicionar ao carrinho
   - Remover do carrinho
   - Atualizar quantidade
4. ✅ Handlebars para geração de páginas dinâmicas
5. ✅ Categorias sobrepostas e aninhadas
6. ✅ Controle de estoque com histórico

## Estrutura do Projeto

```
ecomerce/
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── carrinho.js
│   └── images/
├── routes/
│   ├── index.js
│   ├── vendedor.js
│   ├── consumidor.js
│   └── carrinho.js
├── views/
│   ├── layouts/
│   │   └── main.handlebars
│   ├── vendedor/
│   │   ├── dashboard.handlebars
│   │   ├── jogadores.handlebars
│   │   ├── jogador-form.handlebars
│   │   ├── estoque.handlebars
│   │   └── categorias.handlebars
│   ├── consumidor/
│   │   ├── produtos.handlebars
│   │   ├── jogador-detalhe.handlebars
│   │   ├── carrinho.handlebars
│   │   ├── compra-detalhe.handlebars
│   │   └── compras.handlebars
│   ├── index.handlebars
│   └── login.handlebars
├── server.js
├── package.json
└── README.md
```

## Instalação

1. Instale as dependências:
```bash
npm install
```

2. Inicie o servidor:
```bash
npm start
```

3. Acesse no navegador:
```
http://localhost:3000
```

## Como Usar

### Para Vendedores

1. Acesse a página inicial e clique em "Entrar"
2. Selecione "Vendedor" e clique em "Entrar"
3. No painel do vendedor, você pode:
   - Gerenciar jogadores (adicionar, editar, controlar estoque)
   - Gerenciar categorias

### Para Consumidores

1. Acesse a página inicial e clique em "Entrar"
2. Selecione "Consumidor" e clique em "Entrar"
3. Navegue pelos jogadores disponíveis
4. Use os filtros para pesquisar e ordenar
5. Adicione jogadores ao carrinho
6. Finalize sua compra

## Dados Iniciais

O sistema já vem com alguns jogadores e categorias pré-cadastrados:

**Categorias (Times como categorias principais):**
- Flamengo
  - Subcategorias: Atacante, Meio-campo, Defesa, Goleiro, Até 25 anos, 26-30 anos, Acima de 30
- Palmeiras
  - Subcategorias: Atacante, Meio-campo, Defesa, Goleiro, Até 25 anos, 26-30 anos, Acima de 30
- São Paulo
  - Subcategorias: Atacante, Meio-campo, Defesa, Goleiro, Até 25 anos, 26-30 anos, Acima de 30
- Cruzeiro
  - Subcategorias: Atacante, Meio-campo, Defesa, Goleiro, Até 25 anos, 26-30 anos, Acima de 30
- Corinthians
  - Subcategorias: Atacante, Meio-campo, Defesa, Goleiro, Até 25 anos, 26-30 anos, Acima de 30

**Jogadores:**
- Pedro Santos (Flamengo - Atacante - 24 anos)
- Carlos Almeida (Palmeiras - Meio-campo - 28 anos)
- Roberto Silva (São Paulo - Zagueiro - 32 anos)
- João Pereira (Flamengo - Goleiro - 23 anos)
- Fabio Costa (Cruzeiro - Atacante - 25 anos)
- Lucas Martins (Corinthians - Meio-campo - 29 anos)

## Banco de Dados

O sistema utiliza **SQLite** para armazenamento persistente de dados. O arquivo do banco é `ecommerce.db` e é criado automaticamente na primeira execução.

### Estrutura do Banco

- **categorias**: Armazena categorias e subcategorias (com relacionamento pai-filho)
- **jogadores**: Informações dos jogadores (nome, preço, estoque, etc.)
- **jogador_categorias**: Relacionamento muitos-para-muitos entre jogadores e categorias
- **compras**: Histórico de compras realizadas
- **compra_itens**: Itens de cada compra

### Visualizando o Banco de Dados

Para visualizar e explorar o banco de dados SQLite, você pode usar:

1. **DB Browser for SQLite** (Recomendado)
   - Download: https://sqlitebrowser.org/
   - Abra o arquivo `ecommerce.db` no programa
   - Interface gráfica completa para visualizar tabelas, executar queries, etc.

2. **VS Code com extensão SQLite**
   - Instale a extensão "SQLite" no VS Code
   - Clique com botão direito no arquivo `ecommerce.db` e selecione "Open Database"

3. **Linha de comando SQLite**
   ```bash
   sqlite3 ecommerce.db
   .tables          # Lista todas as tabelas
   .schema          # Mostra a estrutura das tabelas
   SELECT * FROM jogadores;  # Consulta exemplo
   ```

## Observações

- ✅ **Os dados agora são persistentes** - não são perdidos ao reiniciar o servidor
- As imagens dos jogadores usam placeholders
- O sistema não possui autenticação real (apenas simulação de tipos de usuário)
- Todas as funcionalidades obrigatórias foram implementadas
- O AJAX é implementado de forma progressiva (funciona sem JavaScript habilitado)

## Desenvolvimento

Para desenvolvimento com auto-reload:
```bash
npm run dev
```

## Licença

ISC
