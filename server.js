const express = require('express');
const { engine } = require('express-handlebars');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Configuração do Handlebars
app.engine('hbs', engine({
  defaultLayout: 'main',
  extname: '.hbs',
  helpers: {
    eq: (a, b) => a === b,
    multiply: (a, b) => a * b,
    json: (context) => JSON.stringify(context)
  }
}));
app.set('view engine', 'hbs');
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

// Banco de dados SQLite
const database = require('./database');

// Rotas
const indexRoutes = require('./routes/index')(database);
const vendedorRoutes = require('./routes/vendedor')(database);
const consumidorRoutes = require('./routes/consumidor')(database);
const carrinhoRoutes = require('./routes/carrinho')(database);

app.use('/', indexRoutes);
app.use('/vendedor', vendedorRoutes);
app.use('/consumidor', consumidorRoutes);
app.use('/carrinho', carrinhoRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
