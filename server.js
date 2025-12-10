const express = require('express');
const { engine } = require('express-handlebars');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Configuração do Handlebars
app.engine('handlebars', engine({
  defaultLayout: 'main',
  helpers: {
    eq: (a, b) => a === b,
    multiply: (a, b) => a * b,
    json: (context) => JSON.stringify(context)
  }
}));
app.set('view engine', 'handlebars');
app.set('views', './views');

// Middlewares
app.use(express.static('public'));
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Configuração de sessão persistente
app.use(session({
  secret: 'mercado-da-bola-secreto',
  resave: false,
  saveUninitialized: true,
  cookie: { 
    maxAge: 365 * 24 * 60 * 60 * 1000, // 1 ano
    httpOnly: true
  }
}));

// Middleware para inicializar carrinho e usuário
app.use((req, res, next) => {
  if (!req.session.carrinho) {
    req.session.carrinho = [];
  }
  if (!req.session.usuario) {
    req.session.usuario = null;
  }
  res.locals.carrinho = req.session.carrinho;
  res.locals.usuario = req.session.usuario;
  res.locals.quantidadeCarrinho = req.session.carrinho.reduce((total, item) => total + item.quantidade, 0);
  next();
});

// Banco de dados em memória
const db = {
  jogadores: [],
  categorias: [],
  compras: [],
  proximoIdJogador: 1,
  proximoIdCategoria: 1,
  proximoIdCompra: 1
};

// Dados iniciais
db.categorias = [
  { id: 1, nome: 'Flamengo', pai: null },
  { id: 2, nome: 'Palmeiras', pai: null },
  { id: 3, nome: 'São Paulo', pai: null },
  { id: 4, nome: 'Cruzeiro', pai: null },
  { id: 5, nome: 'Corinthians', pai: null },
  { id: 6, nome: 'Atacante', pai: 1 },
  { id: 7, nome: 'Meio-campo', pai: 1 },
  { id: 8, nome: 'Defesa', pai: 1 },
  { id: 9, nome: 'Goleiro', pai: 1 },
  { id: 10, nome: 'Até 25 anos', pai: 1 },
  { id: 11, nome: '26-30 anos', pai: 1 },
  { id: 12, nome: 'Acima de 30', pai: 1 },
  { id: 13, nome: 'Atacante', pai: 2 },
  { id: 14, nome: 'Meio-campo', pai: 2 },
  { id: 15, nome: 'Defesa', pai: 2 },
  { id: 16, nome: 'Goleiro', pai: 2 },
  { id: 17, nome: 'Até 25 anos', pai: 2 },
  { id: 18, nome: '26-30 anos', pai: 2 },
  { id: 19, nome: 'Acima de 30', pai: 2 },
  { id: 20, nome: 'Atacante', pai: 3 },
  { id: 21, nome: 'Meio-campo', pai: 3 },
  { id: 22, nome: 'Defesa', pai: 3 },
  { id: 23, nome: 'Goleiro', pai: 3 },
  { id: 24, nome: 'Até 25 anos', pai: 3 },
  { id: 25, nome: '26-30 anos', pai: 3 },
  { id: 26, nome: 'Acima de 30', pai: 3 },
  { id: 27, nome: 'Atacante', pai: 4 },
  { id: 28, nome: 'Meio-campo', pai: 4 },
  { id: 29, nome: 'Defesa', pai: 4 },
  { id: 30, nome: 'Goleiro', pai: 4 },
  { id: 31, nome: 'Até 25 anos', pai: 4 },
  { id: 32, nome: '26-30 anos', pai: 4 },
  { id: 33, nome: 'Acima de 30', pai: 4 },
  { id: 34, nome: 'Atacante', pai: 5 },
  { id: 35, nome: 'Meio-campo', pai: 5 },
  { id: 36, nome: 'Defesa', pai: 5 },
  { id: 37, nome: 'Goleiro', pai: 5 },
  { id: 38, nome: 'Até 25 anos', pai: 5 },
  { id: 39, nome: '26-30 anos', pai: 5 },
  { id: 40, nome: 'Acima de 30', pai: 5 }
];
db.proximoIdCategoria = 41;

db.jogadores = [
  { 
    id: 1, 
    nome: 'Pedro Santos', 
    descricao: 'Atacante habilidoso com grande capacidade de finalização', 
    foto: '/images/jogador1.jpg', 
    preco: 500000, 
    estoque: 1, 
    categorias: [1, 6, 10], 
    ativo: true,
    idade: 24,
    posicoes: 'Atacante',
    time: 'Flamengo'
  },
  { 
    id: 2, 
    nome: 'Carlos Almeida', 
    descricao: 'Meio-campista com excelente visão de jogo', 
    foto: '/images/jogador2.jpg', 
    preco: 750000, 
    estoque: 1, 
    categorias: [2, 14, 18], 
    ativo: true,
    idade: 28,
    posicoes: 'Meio-campo',
    time: 'Palmeiras'
  },
  { 
    id: 3, 
    nome: 'Roberto Silva', 
    descricao: 'Zagueiro experiente e líder nato', 
    foto: '/images/jogador3.jpg', 
    preco: 400000, 
    estoque: 1, 
    categorias: [3, 22, 26], 
    ativo: true,
    idade: 32,
    posicoes: 'Zagueiro',
    time: 'São Paulo'
  },
  { 
    id: 4, 
    nome: 'João Pereira', 
    descricao: 'Goleiro seguro e com ótimos reflexos', 
    foto: '/images/jogador4.jpg', 
    preco: 300000, 
    estoque: 1, 
    categorias: [1, 9, 10], 
    ativo: true,
    idade: 23,
    posicoes: 'Goleiro',
    time: 'Flamengo'
  },
  { 
    id: 5, 
    nome: 'Fabio Costa', 
    descricao: 'Atacante veloz com grande habilidade nos dribles', 
    foto: '/images/jogador5.jpg', 
    preco: 600000, 
    estoque: 1, 
    categorias: [4, 27, 31], 
    ativo: true,
    idade: 25,
    posicoes: 'Atacante',
    time: 'Cruzeiro'
  },
  { 
    id: 6, 
    nome: 'Lucas Martins', 
    descricao: 'Volante de marcação forte e bom passe', 
    foto: '/images/jogador6.jpg', 
    preco: 450000, 
    estoque: 1, 
    categorias: [5, 35, 39], 
    ativo: true,
    idade: 29,
    posicoes: 'Meio-campo',
    time: 'Corinthians'
  }
];
db.proximoIdJogador = 7;

// Rotas
const indexRoutes = require('./routes/index')(db);
const vendedorRoutes = require('./routes/vendedor')(db);
const consumidorRoutes = require('./routes/consumidor')(db);
const carrinhoRoutes = require('./routes/carrinho')(db);

app.use('/', indexRoutes);
app.use('/vendedor', vendedorRoutes);
app.use('/consumidor', consumidorRoutes);
app.use('/carrinho', carrinhoRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
