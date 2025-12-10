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
  { id: 1, nome: 'Times', pai: null },
  { id: 2, nome: 'Flamengo', pai: 1 },
  { id: 3, nome: 'Palmeiras', pai: 1 },
  { id: 4, nome: 'São Paulo', pai: 1 },
  { id: 5, nome: 'Posições', pai: null },
  { id: 6, nome: 'Atacante', pai: 5 },
  { id: 7, nome: 'Meio-campo', pai: 5 },
  { id: 8, nome: 'Defesa', pai: 5 },
  { id: 9, nome: 'Goleiro', pai: 5 },
  { id: 10, nome: 'Faixa Etária', pai: null },
  { id: 11, nome: 'Até 25 anos', pai: 10 },
  { id: 12, nome: '26-30 anos', pai: 10 },
  { id: 13, nome: 'Acima de 30', pai: 10 }
];
db.proximoIdCategoria = 14;

db.jogadores = [
  { 
    id: 1, 
    nome: 'Pedro Santos', 
    descricao: 'Atacante habilidoso com grande capacidade de finalização', 
    foto: '/images/jogador1.jpg', 
    preco: 500000, 
    estoque: 1, 
    categorias: [2, 6, 11], 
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
    categorias: [3, 7, 12], 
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
    categorias: [4, 8, 13], 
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
    categorias: [2, 9, 11], 
    ativo: true,
    idade: 23,
    posicoes: 'Goleiro',
    time: 'Flamengo'
  }
];
db.proximoIdJogador = 5;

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
